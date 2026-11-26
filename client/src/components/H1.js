import { useShopContext } from "../MyContext";

function H1() {
  const { filterBy_categories } = useShopContext();
  const heading =
    filterBy_categories === "all" ? "All Products" : filterBy_categories;

  return (
    <h1 title="H1" style={{ textTransform: "capitalize" }}>
      {heading}
    </h1>
  );
}

export default H1;
