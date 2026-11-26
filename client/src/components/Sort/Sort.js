import TextField from "@mui/material/TextField";
import "./Sort.css";
import FilterBy from "../FilterBy";
import SortBy from "../SortBy";
import FilterByPrice from "../FilterByPrice";
import { useShopContext } from "../../MyContext";

function Sort({ sort_categories, setFilterBy_categories }) {
  const { searchQuery, setSearchQuery } = useShopContext();

  return (
    <div title="Sort" className="Sort" style={{ flexWrap: "wrap", gap: "8px" }}>
      <TextField
        size="small"
        label="Search products"
        variant="outlined"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{ marginRight: "10px", minWidth: "180px" }}
      />
      <FilterBy
        filterBy_categories={sort_categories}
        setFilterBy_categories={setFilterBy_categories}
      />
      <SortBy />
      <FilterByPrice />
    </div>
  );
}

export default Sort;
