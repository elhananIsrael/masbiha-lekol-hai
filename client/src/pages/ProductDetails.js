import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Alert, Box, Button, Typography } from "@mui/material";
import AddReductItemCart from "../components/AddReductItemCart/AddReductItemCart";
import Loader from "../components/Loader/Loader";
import { useShopContext } from "../MyContext";

function ProductDetails() {
  const { productsArr, cartQuantities, isLoading } = useShopContext();
  const { _id } = useParams();
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const productFromList = productsArr.find((item) => item._id === _id) || null;
  const product = productFromList || fetchedProduct;

  useEffect(() => {
    setNotFound(false);
    if (productFromList || isLoading) return;

    let cancelled = false;
    fetch(`/api/products/${_id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Product not found");
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setFetchedProduct(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotFound(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [_id, productFromList, isLoading]);

  if (isLoading && !product) {
    return (
      <Box sx={{ py: 3 }}>
        <h1>Product Details</h1>
        <Loader />
      </Box>
    );
  }

  if (notFound || !product?._id) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Product not found.
        </Alert>
        <Button component={Link} to="/" variant="outlined">
          Back to Products
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 3 }}>
      <Button component={Link} to="/" variant="text" sx={{ mb: 2 }}>
        ← Back to Products
      </Button>
      <div title={product.title} className="Product-card">
        <h1>Product Details</h1>
        <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
          ID Number: {_id}
        </Typography>
        <div className="Product-image">
          <img
            alt={product.title}
            src={product.image}
            style={{
              maxWidth: "320px",
              padding: "20px",
              marginLeft: "auto",
              marginRight: "auto",
              display: "block",
            }}
          />
        </div>
        <div className="Product-info">
          <h5>{product.title}</h5>
          <p>{product.description}</p>
          <h5>Category: {product.category}</h5>
          <h5>
            Rating: {product.rating?.rate ?? 0} ({product.rating?.count ?? 0}{" "}
            reviews)
          </h5>
          <h6 style={{ marginBottom: "10px" }}>${product.price}</h6>
          <div style={{ display: "inline-block" }}>
            <AddReductItemCart
              _id={_id}
              quantity={cartQuantities[_id] || 0}
            />
          </div>
        </div>
      </div>
    </Box>
  );
}

export default ProductDetails;
