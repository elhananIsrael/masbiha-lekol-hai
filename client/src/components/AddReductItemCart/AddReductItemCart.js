import "./AddReductItemCart.css";
import { useShopContext } from "../../MyContext";
import ButtonGroup from "@mui/material/ButtonGroup";
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import Typography from "@mui/material/Typography";

function AddReductItemCart({ _id, quantity }) {
  const { cartQuantities, addItemQuantity, removeItemQuantity } =
    useShopContext();
  const displayQuantity =
    quantity !== undefined ? Number(quantity) : cartQuantities[_id] || 0;

  return (
    <ButtonGroup
      size="small"
      variant="outlined"
      aria-label="Cart quantity controls"
    >
      <Button
        aria-label="Decrease quantity"
        disabled={displayQuantity <= 0}
        onClick={() => {
          removeItemQuantity(_id);
        }}
      >
        <RemoveIcon fontSize="small" />
      </Button>

      <Button disabled sx={{ p: 0, width: "auto" }}>
        <Typography
          sx={{ color: "#757575", fontSize: 14, fontWeight: "small", m: 0 }}
          variant="caption"
          display="block"
        >
          {displayQuantity}
        </Typography>
      </Button>

      <Button
        aria-label="Increase quantity"
        onClick={() => {
          addItemQuantity(_id);
        }}
      >
        <AddIcon fontSize="small" />
      </Button>
    </ButtonGroup>
  );
}
export default AddReductItemCart;
