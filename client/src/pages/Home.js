import { useEffect } from "react";
import { Alert, Box, Button, Typography } from "@mui/material";
import Header from "../components/Header/Header";
import Loader from "../components/Loader/Loader";
import Products from "../components/Products/Products";
import { useShopContext } from "../MyContext";

const getTimeOfDay = () => {
  const hours = new Date().getHours();
  if (hours < 12) return "Morning";
  if (hours < 17) return "Afternoon";
  return "Night";
};

function Home() {
  const {
    productsArr,
    allCategories,
    setFilterBy_categories,
    isLoading,
    fetchError,
    reloadProducts,
  } = useShopContext();

  useEffect(() => {
    setFilterBy_categories("all");
  }, [setFilterBy_categories]);

  if (isLoading) {
    return (
      <>
        <h1>WELCOME! - Good {getTimeOfDay()}!</h1>
        <Loader />
      </>
    );
  }

  if (fetchError) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={reloadProducts}>
              Retry
            </Button>
          }
        >
          {fetchError}
        </Alert>
      </Box>
    );
  }

  if (productsArr.length === 0) {
    return (
      <Box sx={{ py: 6, textAlign: "center" }}>
        <Typography variant="h5" color="text.secondary">
          No products available yet.
        </Typography>
      </Box>
    );
  }

  return (
    <>
      <Header
        header_categories={allCategories}
        setFilterBy_categories={setFilterBy_categories}
      />
      <Products />
    </>
  );
}

export default Home;
