import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import Button from "@mui/material/Button";
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { Badge, ListItemAvatar, Typography } from "@mui/material";
import { useShopContext } from "../MyContext";
import AddReductItemCart from "./AddReductItemCart/AddReductItemCart";
import { useState } from "react";
import CartSummary from "./CartSummary/CartSummary";

const MyCartDrawer = () => {
  const { cartItems, cartLength } = useShopContext();
  const [drawerState, setDrawerState] = useState(false);

  const toggleDrawer = (open) => (event) => {
    if (
      event.type === "keydown" &&
      (event.key === "Tab" || event.key === "Shift")
    ) {
      return;
    }

    setDrawerState(open);
  };

  const list = () => (
    <Box
      sx={{ width: 280 }}
      role="presentation"
      onKeyDown={toggleDrawer(false)}
    >
      {cartItems.length === 0 ? (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ p: 3, textAlign: "center" }}
        >
          Your cart is empty.
        </Typography>
      ) : (
        <List
          sx={{ width: "100%", maxWidth: 360, bgcolor: "background.paper" }}
        >
          {cartItems.map((cartItem) => (
            <ListItem alignItems="flex-start" key={cartItem._id}>
              <ListItemAvatar>
                <img
                  alt={cartItem.title}
                  src={cartItem.image}
                  style={{
                    paddingRight: "5px",
                    width: "50px",
                    height: "50px",
                    objectFit: "contain",
                  }}
                />
              </ListItemAvatar>
              <div style={{ flexDirection: "column" }}>
                <ListItemText primary={cartItem.title} />
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  <Typography
                    sx={{ display: "inline", alignSelf: "left", mb: 1 }}
                    component="span"
                    variant="body2"
                    color="text.primary"
                  >
                    ${cartItem.price}
                  </Typography>
                  <AddReductItemCart
                    _id={cartItem._id}
                    quantity={cartItem.quantity}
                  />
                </Box>
              </div>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );

  return (
    <Box sx={{ flexGrow: 0 }}>
      <Button
        size="large"
        aria-label="show My Cart"
        color="inherit"
        onClick={toggleDrawer(true)}
      >
        <span>MY CART</span>
        {cartLength > 0 ? (
          <Badge badgeContent={cartLength} color="error" sx={{ ml: 1 }}>
            <ShoppingCartIcon />
          </Badge>
        ) : (
          <ShoppingCartOutlinedIcon sx={{ ml: 1 }} />
        )}
      </Button>
      <Drawer open={drawerState} onClose={toggleDrawer(false)}>
        <div>
          <p
            style={{
              textAlign: "center",
              color: "green",
              marginBottom: "5px",
            }}
          >
            MY CART
          </p>
        </div>
        <Divider />
        <CartSummary />
        <Divider />
        {list()}
      </Drawer>
    </Box>
  );
};

export default MyCartDrawer;
