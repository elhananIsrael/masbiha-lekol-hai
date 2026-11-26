// https://mui.com/x/react-data-grid/editing/
import PropTypes from "prop-types";
import { useState, useEffect, useMemo } from "react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Close";
import { DataGrid, GridRowModes, GridActionsCellItem } from "@mui/x-data-grid";
import { Alert, Box, Button, Snackbar, Stack, Typography } from "@mui/material";
import Loader from "../components/Loader/Loader";
import EditToolbar from "../components/EditToolbar";
import { useShopContext } from "../MyContext";

EditToolbar.propTypes = {
  setRowModesModel: PropTypes.func.isRequired,
  setRows: PropTypes.func.isRequired,
};

const DEFAULT_CATEGORIES = [
  "jewelery",
  "men's clothing",
  "electronics",
  "women's clothing",
];

const mapProductToRow = (product) => ({
  id: product._id,
  title: product.title || "",
  price: product.price ?? 0,
  description: product.description || "",
  category: product.category || "",
  image: product.image || "",
  rate: product.rating?.rate ?? 0,
  count: product.rating?.count ?? 0,
  isNew: false,
});

function Admin() {
  const {
    productsArr,
    allCategories,
    isLoading,
    fetchError,
    reloadProducts,
    createProduct,
    updateProduct,
    removeProduct,
  } = useShopContext();

  const [rowModesModel, setRowModesModel] = useState({});
  const [rows, setRows] = useState([]);
  const [feedback, setFeedback] = useState({
    open: false,
    severity: "success",
    message: "",
  });

  const categoryOptions = useMemo(
    () => Array.from(new Set([...DEFAULT_CATEGORIES, ...allCategories])),
    [allCategories]
  );

  useEffect(() => {
    setRows(productsArr.map(mapProductToRow));
  }, [productsArr]);

  const showFeedback = (severity, message) => {
    setFeedback({ open: true, severity, message });
  };

  const handleRowEditStart = (params, event) => {
    event.defaultMuiPrevented = true;
  };

  const handleRowEditStop = (params, event) => {
    event.defaultMuiPrevented = true;
  };

  const handleEditClick = (id) => () => {
    setRowModesModel((prev) => ({
      ...prev,
      [id]: { mode: GridRowModes.Edit },
    }));
  };

  const handleSaveClick = (id) => () => {
    setRowModesModel((prev) => ({
      ...prev,
      [id]: { mode: GridRowModes.View },
    }));
  };

  const handleDeleteClick = (id) => async () => {
    const targetRow = rows.find((row) => row.id === id);
    if (targetRow?.isNew) {
      setRows((prev) => prev.filter((row) => row.id !== id));
      return;
    }

    try {
      await removeProduct(id);
      showFeedback("success", "Product deleted successfully.");
    } catch (error) {
      showFeedback("error", error.message || "Failed to delete product.");
    }
  };

  const handleCancelClick = (id) => () => {
    setRowModesModel((prev) => ({
      ...prev,
      [id]: { mode: GridRowModes.View, ignoreModifications: true },
    }));

    const editedRow = rows.find((row) => row.id === id);
    if (editedRow?.isNew) {
      setRows((prev) => prev.filter((row) => row.id !== id));
    }
  };

  const processRowUpdate = async (newRow) => {
    const trimmedTitle = String(newRow.title || "").trim();
    const numericPrice = Number(newRow.price);

    if (!trimmedTitle) {
      throw new Error("Title is required.");
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      throw new Error("Price must be a non-negative number.");
    }

    const payload = {
      title: trimmedTitle,
      price: numericPrice,
      description: String(newRow.description || ""),
      category: String(newRow.category || ""),
      image: String(newRow.image || ""),
      rating: {
        rate: Math.min(5, Math.max(0, Number(newRow.rate) || 0)),
        count: Math.max(0, Math.floor(Number(newRow.count) || 0)),
      },
    };

    if (newRow.isNew) {
      const created = await createProduct(payload);
      const savedRow = mapProductToRow(created);
      setRows((prev) =>
        prev.map((row) => (row.id === newRow.id ? savedRow : row))
      );
      showFeedback("success", "Product created successfully.");
      return savedRow;
    }

    const updated = await updateProduct(newRow.id, payload);
    const savedRow = mapProductToRow(updated);
    setRows((prev) =>
      prev.map((row) => (row.id === newRow.id ? savedRow : row))
    );
    showFeedback("success", "Product updated successfully.");
    return savedRow;
  };

  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 90,
      type: "string",
      editable: false,
    },
    {
      field: "title",
      headerName: "Title",
      width: 300,
      type: "string",
      editable: true,
    },
    {
      field: "price",
      headerName: "Price",
      width: 85,
      type: "number",
      editable: true,
    },
    {
      field: "description",
      headerName: "Description",
      width: 240,
      type: "string",
      editable: true,
    },
    {
      field: "category",
      headerName: "Category",
      type: "singleSelect",
      valueOptions: categoryOptions,
      width: 150,
      editable: true,
    },
    {
      field: "image",
      headerName: "Image",
      width: 100,
      type: "string",
      editable: true,
      renderCell: (params) =>
        params.value ? (
          <img
            alt="Product"
            src={params.value}
            width="45"
            height="45"
            style={{ objectFit: "contain" }}
          />
        ) : null,
    },
    {
      field: "rate",
      headerName: "Rate",
      width: 75,
      type: "number",
      editable: true,
    },
    {
      field: "count",
      headerName: "Count",
      width: 75,
      type: "number",
      editable: true,
    },
    {
      field: "actions",
      type: "actions",
      headerName: "Actions",
      width: 100,
      cellClassName: "actions",
      getActions: ({ id }) => {
        const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;

        if (isInEditMode) {
          return [
            <GridActionsCellItem
              icon={<SaveIcon />}
              label="Save"
              onClick={handleSaveClick(id)}
            />,
            <GridActionsCellItem
              icon={<CancelIcon />}
              label="Cancel"
              className="textPrimary"
              onClick={handleCancelClick(id)}
              color="inherit"
            />,
          ];
        }

        return [
          <GridActionsCellItem
            icon={<EditIcon />}
            label="Edit"
            className="textPrimary"
            onClick={handleEditClick(id)}
            color="inherit"
          />,
          <GridActionsCellItem
            icon={<DeleteIcon />}
            label="Delete"
            onClick={handleDeleteClick(id)}
            color="inherit"
          />,
        ];
      },
    },
  ];

  if (isLoading) {
    return (
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Admin Catalog Management
        </Typography>
        <Loader />
      </Box>
    );
  }

  if (fetchError) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={reloadProducts}>
              Retry
            </Button>
          }
        >
          {fetchError}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant="h4" gutterBottom>
        Admin Catalog Management
      </Typography>
      <div style={{ height: 550, width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          editMode="row"
          rowModesModel={rowModesModel}
          onRowEditStart={handleRowEditStart}
          onRowEditStop={handleRowEditStop}
          processRowUpdate={processRowUpdate}
          onProcessRowUpdateError={(error) =>
            showFeedback("error", error.message || "Failed to save product.")
          }
          components={{
            Toolbar: EditToolbar,
            NoRowsOverlay: () => (
              <Stack height="100%" alignItems="center" justifyContent="center">
                No Products In DB
              </Stack>
            ),
            NoResultsOverlay: () => (
              <Stack height="100%" alignItems="center" justifyContent="center">
                Local filter returns no result
              </Stack>
            ),
          }}
          componentsProps={{
            toolbar: {
              setRows,
              setRowModesModel,
            },
          }}
          experimentalFeatures={{ newEditingApi: true }}
        />
      </div>

      <Snackbar
        open={feedback.open}
        autoHideDuration={4000}
        onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          onClose={() => setFeedback((prev) => ({ ...prev, open: false }))}
          severity={feedback.severity}
          sx={{ width: "100%" }}
        >
          {feedback.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default Admin;
