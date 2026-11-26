import { Box } from "@mui/material";
import Cart from "../components/Cart/Cart";
import CartSummary from "../components/CartSummary/CartSummary";

function CartPage() {
  return (
    <Box sx={{ py: 4 }}>
      <CartSummary />
      <Cart wid="100%" />
    </Box>
  );
}

export default CartPage;
