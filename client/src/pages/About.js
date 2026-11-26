import { Box, Button, Paper, Typography } from "@mui/material";
import { Link } from "react-router-dom";

function About() {
  return (
    <Box sx={{ py: 4 }}>
      <Paper elevation={2} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          About Masbiha Lekol Hai (משביע לכל חי)
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Masbiha Lekol Hai is a full-stack e-commerce catalog and shopping cart
          application built with React, Material UI, Express, and MongoDB.
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Browse products by category, price range, or keyword, inspect product
          details, manage your shopping cart, and administer the product catalog
          from the Admin page.
        </Typography>
        <Button component={Link} to="/" variant="contained" sx={{ mr: 2 }}>
          Browse Store
        </Button>
        <Button component={Link} to="/admin" variant="outlined">
          Open Admin
        </Button>
      </Paper>
    </Box>
  );
}

export default About;
