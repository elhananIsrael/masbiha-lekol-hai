import "./Cart.css";
import CartProduct from "../CartProduct/CartProduct";
import { useShopContext } from "../../MyContext";

function Cart({ wid }) {
  const { cartItems, cartLength } = useShopContext();
  return (
    <div className="Cart" style={{ width: wid }}>
      <div>
        <p style={{ textAlign: "center", color: "green", marginBottom: "5px" }}>
          MY CART
        </p>
      </div>
      {cartLength > 0 &&
        cartItems.map((cartItem) => (
          <CartProduct
            key={cartItem._id}
            _id={cartItem._id}
            title={cartItem.description}
            src={cartItem.image}
            cartItem_info={cartItem.title}
            price={cartItem.price}
            quantity={cartItem.quantity}
          />
        ))}
    </div>
  );
}

export default Cart;
