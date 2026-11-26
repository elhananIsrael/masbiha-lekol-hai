import React, { useState, useEffect, useMemo, useCallback } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import MyContext from "./MyContext";
import MyAppBar from "./components/MyAppBar/MyAppBar";
import Home from "./pages/Home";
import About from "./pages/About";
import ProductDetails from "./pages/ProductDetails";
import Admin from "./pages/Admin";
import CartPage from "./pages/Cart";

const CART_STORAGE_KEY = "masbiha_cart_v1";
const SHIPPING_FEE = 9.99;

const getAllCategories = (productsArray) =>
  Array.from(
    new Set(productsArray.map((p) => p.category).filter(Boolean))
  );

const getPricesRange = (productsArray) => {
  if (!productsArray || productsArray.length === 0) {
    return [0, 100];
  }
  const prices = productsArray
    .map((p) => Number(p.price))
    .filter((p) => Number.isFinite(p));
  if (prices.length === 0) {
    return [0, 100];
  }
  return [Math.floor(Math.min(...prices)), Math.ceil(Math.max(...prices))];
};

const loadStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
};

function App() {
  const [productsArr, setProductsArr] = useState([]);
  const [cartQuantities, setCartQuantities] = useState(loadStoredCart);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [pricesRangeLocal, setPricesRangeLocal] = useState([0, 100]);
  const [sortBy, setSortBy] = useState("sortAlphabeticallyAZ");
  const [filterBy_categories, setFilterBy_categories] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const allCategories = useMemo(
    () => getAllCategories(productsArr),
    [productsArr]
  );

  const pricesRange = useMemo(
    () => getPricesRange(productsArr),
    [productsArr]
  );

  useEffect(() => {
    setPricesRangeLocal(pricesRange);
  }, [pricesRange]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartQuantities));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [cartQuantities]);

  const getAllProductsFromServer = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const productsFromDB = await response.json();
      setProductsArr(Array.isArray(productsFromDB) ? productsFromDB : []);
    } catch (error) {
      console.error("Error fetching products:", error);
      setFetchError(error.message || "Failed to load products");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    getAllProductsFromServer();
  }, [getAllProductsFromServer]);

  const updateItemQuantity = useCallback((_id, delta) => {
    setCartQuantities((prev) => {
      const current = Number(prev[_id]) || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const { [_id]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [_id]: next };
    });
  }, []);

  const addItemQuantity = useCallback(
    (_id) => updateItemQuantity(_id, 1),
    [updateItemQuantity]
  );

  const removeItemQuantity = useCallback(
    (_id) => updateItemQuantity(_id, -1),
    [updateItemQuantity]
  );

  const clearCart = useCallback(() => {
    setCartQuantities({});
  }, []);

  const createProduct = useCallback(async (productData) => {
    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(
        payload.errors?.join(", ") || payload.message || "Failed to create product"
      );
    }
    setProductsArr((prev) => [...prev, payload]);
    return payload;
  }, []);

  const updateProduct = useCallback(async (_id, productData) => {
    const response = await fetch(`/api/products/${_id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productData),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(
        payload.errors?.join(", ") || payload.message || "Failed to update product"
      );
    }
    setProductsArr((prev) =>
      prev.map((item) => (item._id === _id ? payload : item))
    );
    return payload;
  }, []);

  const removeProduct = useCallback(async (_id) => {
    const response = await fetch(`/api/products/${_id}`, {
      method: "DELETE",
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.message || "Failed to delete product");
    }
    setProductsArr((prev) => prev.filter((item) => item._id !== _id));
    setCartQuantities((prev) => {
      if (!( _id in prev)) return prev;
      const { [_id]: _removed, ...rest } = prev;
      return rest;
    });
    return payload;
  }, []);

  const cartItems = useMemo(
    () =>
      productsArr
        .filter((product) => (cartQuantities[product._id] || 0) > 0)
        .map((product) => ({
          ...product,
          quantity: cartQuantities[product._id],
        })),
    [productsArr, cartQuantities]
  );

  const cartLength = cartItems.length;

  const { totalPrice, shipping, total } = useMemo(() => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + Number(item.price) * item.quantity,
      0
    );
    const totalAmount = cartLength === 0 ? 0 : subtotal + SHIPPING_FEE;
    return {
      totalPrice: subtotal.toFixed(2),
      shipping: SHIPPING_FEE.toFixed(2),
      total: totalAmount.toFixed(2),
    };
  }, [cartItems, cartLength]);

  const contextValue = useMemo(
    () => ({
      productsArr,
      setProductsArr,
      isLoading,
      fetchError,
      reloadProducts: getAllProductsFromServer,
      createProduct,
      updateProduct,
      removeProduct,
      cartQuantities,
      cartItems,
      cartLength,
      addItemQuantity,
      removeItemQuantity,
      updateItemQuantity,
      clearCart,
      pricesRange,
      pricesRangeLocal,
      setPricesRangeLocal,
      allCategories,
      filterBy_categories,
      setFilterBy_categories,
      sortBy,
      setSortBy,
      searchQuery,
      setSearchQuery,
      totalPrice,
      shipping,
      total,
    }),
    [
      productsArr,
      isLoading,
      fetchError,
      getAllProductsFromServer,
      createProduct,
      updateProduct,
      removeProduct,
      cartQuantities,
      cartItems,
      cartLength,
      addItemQuantity,
      removeItemQuantity,
      updateItemQuantity,
      clearCart,
      pricesRange,
      pricesRangeLocal,
      allCategories,
      filterBy_categories,
      sortBy,
      searchQuery,
      totalPrice,
      shipping,
      total,
    ]
  );

  return (
    <Router>
      <MyContext.Provider value={contextValue}>
        <MyAppBar />
        <div className="myBody">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products/:_id" element={<ProductDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/cart" element={<CartPage />} />
          </Routes>
        </div>
      </MyContext.Provider>
    </Router>
  );
}

export default App;
