import { useShopContext } from "../../MyContext";
import Button from "@mui/material/Button";
import "./CartSummary.css";

function CartSummary() {
  const { totalPrice, shipping, total, cartLength, clearCart } =
    useShopContext();
  return (
    <>
      <dl className="dlist-align">
        <dt>Total price:</dt>
        <dd className="text-right ml-3">${totalPrice}</dd>
      </dl>
      <dl className="dlist-align">
        <dt>Shipping:</dt>
        <dd className="text-right ml-3">${cartLength > 0 ? shipping : "0.00"}</dd>
      </dl>
      <dl className="dlist-align">
        <dt>Total:</dt>
        <dd className="text-right text-dark b ml-3">
          <strong>${total}</strong>
        </dd>
      </dl>
      <span
        style={{ pointerEvents: "none" }}
        className="btn btn-out btn-success btn-square btn-main mt-2"
      >
        Good Luck Shopping!
      </span>
      {cartLength > 0 && (
        <Button
          size="small"
          color="error"
          variant="text"
          onClick={clearCart}
          sx={{ mt: 1, width: "100%" }}
        >
          Clear Cart
        </Button>
      )}
    </>
  );
}

export default CartSummary;
