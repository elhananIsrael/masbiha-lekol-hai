import PropTypes from "prop-types";
import { styled } from "@mui/material/styles";
import Slider, { SliderThumb } from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import { Box } from "@mui/material";
import { useShopContext } from "../MyContext";

const AirbnbSlider = styled(Slider)(({ theme }) => ({
  color: "#3a8589",
  height: 3,
  padding: "13px 0",
  "& .MuiSlider-thumb": {
    height: 27,
    width: 27,
    backgroundColor: "#fff",
    border: "1px solid currentColor",
    "&:hover": {
      boxShadow: "0 0 0 8px rgba(58, 133, 137, 0.16)",
    },
    "& .airbnb-bar": {
      height: 9,
      width: 1,
      backgroundColor: "currentColor",
      marginLeft: 1,
      marginRight: 1,
    },
  },
  "& .MuiSlider-track": {
    height: 3,
  },
  "& .MuiSlider-rail": {
    color: theme.palette.mode === "dark" ? "#bfbfbf" : "#d8d8d8",
    opacity: theme.palette.mode === "dark" ? undefined : 1,
    height: 3,
  },
}));

function AirbnbThumbComponent(props) {
  const { children, ...other } = props;
  return (
    <SliderThumb {...other}>
      {children}
      <span className="airbnb-bar" />
      <span className="airbnb-bar" />
      <span className="airbnb-bar" />
    </SliderThumb>
  );
}

AirbnbThumbComponent.propTypes = {
  children: PropTypes.node,
};

function FilterByPrice() {
  const {
    pricesRange: [minPrice, maxPrice],
    pricesRangeLocal,
    setPricesRangeLocal,
  } = useShopContext();

  const handleChange = (event, newValue) => {
    setPricesRangeLocal([...newValue]);
  };

  return (
    <Box sx={{ width: 170, marginLeft: "10px" }}>
      <Typography gutterBottom variant="body2">
        Filter By Price (${pricesRangeLocal[0]} - ${pricesRangeLocal[1]})
      </Typography>
      <AirbnbSlider
        value={pricesRangeLocal}
        onChange={handleChange}
        valueLabelDisplay="auto"
        max={maxPrice}
        min={minPrice}
        components={{
          Thumb: AirbnbThumbComponent,
        }}
        disableSwap
        getAriaLabel={(index) =>
          index === 0 ? "Minimum price" : "Maximum price"
        }
      />
    </Box>
  );
}

export default FilterByPrice;
