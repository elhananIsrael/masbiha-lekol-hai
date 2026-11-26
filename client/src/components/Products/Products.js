import React, { useMemo } from "react";
import { Box, Button, Typography } from "@mui/material";
import Product from "../Product/Product";
import "./Products.css";
import { useShopContext } from "../../MyContext";

const comparators = {
  sortAlphabeticallyAZ: (a, b) => (a.title || "").localeCompare(b.title || ""),
  sortAlphabeticallyZA: (a, b) => (b.title || "").localeCompare(a.title || ""),
  sortPriceLowToHigh: (a, b) => Number(a.price) - Number(b.price),
  sortPriceHighToLow: (a, b) => Number(b.price) - Number(a.price),
  sortBestSelling: (a, b) => (b.rating?.count || 0) - (a.rating?.count || 0),
  sortFeatured: (a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0),
};

function Products() {
  const {
    productsArr,
    cartQuantities,
    pricesRange,
    pricesRangeLocal: [minPriceLocal, maxPriceLocal],
    setPricesRangeLocal,
    filterBy_categories,
    setFilterBy_categories,
    sortBy,
    searchQuery,
    setSearchQuery,
  } = useShopContext();

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const comparator = comparators[sortBy] || comparators.sortAlphabeticallyAZ;

    return productsArr
      .filter((product) => {
        const matchesCategory =
          filterBy_categories === "all" ||
          product.category === filterBy_categories;
        const matchesPrice =
          product.price >= minPriceLocal && product.price <= maxPriceLocal;
        const matchesSearch =
          !normalizedSearch ||
          (product.title || "").toLowerCase().includes(normalizedSearch) ||
          (product.description || "").toLowerCase().includes(normalizedSearch);
        return matchesCategory && matchesPrice && matchesSearch;
      })
      .sort(comparator);
  }, [
    productsArr,
    filterBy_categories,
    minPriceLocal,
    maxPriceLocal,
    searchQuery,
    sortBy,
  ]);

  if (filteredProducts.length === 0) {
    return (
      <Box sx={{ textAlign: "center", py: 6 }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No products match your current filters.
        </Typography>
        <Button
          variant="outlined"
          onClick={() => {
            setFilterBy_categories("all");
            setSearchQuery("");
            setPricesRangeLocal(pricesRange);
          }}
        >
          Reset Filters
        </Button>
      </Box>
    );
  }

  return (
    <section title="Products" className="Products">
      {filteredProducts.map((product) => (
        <Product
          key={product._id}
          _id={product._id}
          title={product.description}
          src={product.image}
          product_info={product.title}
          price={product.price}
          quantity={cartQuantities[product._id] || 0}
        />
      ))}
    </section>
  );
}

export default Products;
