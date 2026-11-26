import { createContext, useContext } from "react";

const MyContext = createContext(null);

export const useShopContext = () => {
  const context = useContext(MyContext);
  if (!context) {
    throw new Error("useShopContext must be used within MyContext.Provider");
  }
  return context;
};

export default MyContext;
