import TextField from "@mui/material/TextField";
import { useShopContext } from "../MyContext";

function SortBy() {
  const { sortBy, setSortBy } = useShopContext();

  return (
    <TextField
      select
      sx={{ marginRight: "10px" }}
      size="small"
      label="Sort By:"
      value={sortBy}
      onChange={(e) => {
        setSortBy(e.target.value);
      }}
      SelectProps={{
        native: true,
      }}
      variant="outlined"
    >
      <option value="sortAlphabeticallyAZ">Alphabetically, A-Z</option>
      <option value="sortAlphabeticallyZA">Alphabetically, Z-A</option>
      <option value="sortPriceLowToHigh">Price, low to high</option>
      <option value="sortPriceHighToLow">Price, high to low</option>
      <option value="sortBestSelling">Best Selling</option>
      <option value="sortFeatured">Featured</option>
    </TextField>
  );
}

export default SortBy;
