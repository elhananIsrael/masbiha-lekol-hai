// https://mui.com/x/react-data-grid/editing/
import PropTypes from "prop-types";
import { useState, useEffect, useRef } from "react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/DeleteOutlined";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Close";
import { DataGrid, GridRowModes, GridActionsCellItem } from "@mui/x-data-grid";
import Loader from "../components/Loader/Loader";
import EditToolbar from "../components/EditToolbar";
import { Stack } from "@mui/material";
import CustomPagination from "../components/CustomPagination";

EditToolbar.propTypes = {
  setRowModesModel: PropTypes.func.isRequired,
  setRows: PropTypes.func.isRequired,
};

function Admin({ productsArr }) {
  const [rowModesModel, setRowModesModel] = useState({});
  const [rows, setRows] = useState([]);
  const divRef = useRef(null);

  const handleRowEditStart = (params, event) => {
    event.defaultMuiPrevented = true;
  };

  const handleRowEditStop = (params, event) => {
    event.defaultMuiPrevented = true;
  };

  const handleEditClick = (id) => () => {
    setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } });
  };

  const handleSaveClick = (id) => () => {
    setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View } });
  };

  const handleDeleteClick = (id) => () => {
    setRows(rows.filter((row) => row.id !== id));
  };

  const handleCancelClick = (id) => () => {
    setRowModesModel({
      ...rowModesModel,
      [id]: { mode: GridRowModes.View, ignoreModifications: true },
    });

    const editedRow = rows.find((row) => row.id === id);
    if (editedRow.isNew) {
      setRows(rows.filter((row) => row.id !== id));
    }
  };

  const processRowUpdate = (newRow) => {
    const updatedRow = { ...newRow, isNew: false };
    setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
    return updatedRow;
  };

  const columns = [
    {
      field: "id",
      headerName: "ID",
      width: 50,
      type: "string",
      editable: false,
    },
    {
      field: "title",
      headerName: "Title",
      width: 350,
      type: "string",
      editable: true,
    },
    {
      field: "price",
      headerName: "Price",
      width: 70,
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
      valueOptions: [
        "jewelery",
        "men's clothing",
        "electronics",
        "women's clothing",
      ],
      width: 140,
      editable: true,
    },
    {
      field: "image",
      headerName: "Image",
      width: 100,
      type: "string",
      editable: true,
      renderCell: (params) => (
        <img alt="my-img" src={params.value} width="50" height="50" />
      ),
      // disableExport: true,
    },
    {
      field: "rate",
      headerName: "Rate",
      width: 70,
      type: "number",
      editable: true,
    },
    {
      field: "count",
      headerName: "Count",
      width: 70,
      type: "number",
      editable: true,
    },
    {
      field: "actions",
      type: "actions",
      headerName: "Actions",
      width: 100,
      cellClassName: "actions",
      // disableExport: true,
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

  // console.log("rowModesModel", rowModesModel);
  // console.log("rows", rows);

  useEffect(() => {
    let tempRows = [...rows];
    productsArr.map(
      (myProduct) =>
        (tempRows = [
          ...tempRows,

          {
            id: myProduct._id,
            title: myProduct.title,
            price: myProduct.price,
            description: myProduct.description,
            category: myProduct.category,
            image: myProduct.image,
            rate: myProduct.rating.rate,
            count: myProduct.rating.count,
          },
        ])
    );
    setRows(tempRows);
    if (
      (divRef !== undefined || divRef !== null) &&
      divRef.current &&
      divRef.current
    ) {
      console.log(divRef.current);
      divRef.current.style.height = `${60.5 * tempRows.length}px`;
      console.log(divRef.current.style.height);
    }
    // console.log("tempRows", tempRows);
  }, [productsArr]);
  return (
    <>
      {productsArr.length > 0 ? (
        // <div ref={divRef} style={{ height: "100%", width: "100%" }}>
        // <Box
        //   ref={divRef}
        //   sx={{
        //     height: "100%",
        //     width: "100%",
        //     "& .actions": {
        //       color: "text.secondary",
        //     },
        //     "& .textPrimary": {
        //       color: "text.primary",
        //     },
        //   }}
        // >
        <div style={{ height: 500, width: "100%" }}>
          <div style={{ display: "flex", height: 500 }}>
            <div style={{ flexGrow: 1, height: 500 }}>
              <DataGrid
                rows={rows}
                columns={columns}
                editMode="row"
                // options={{
                //   paging: false,
                // }}
                rowModesModel={rowModesModel}
                onRowEditStart={handleRowEditStart}
                onRowEditStop={handleRowEditStop}
                processRowUpdate={processRowUpdate}
                // pagination
                // pageSize={6}
                // rowsPerPageOptions={[6]}
                components={{
                  // Pagination: CustomPagination,
                  // Pagination: "",
                  Toolbar: EditToolbar,
                  NoRowsOverlay: () => (
                    <Stack
                      height="100%"
                      alignItems="center"
                      justifyContent="center"
                    >
                      No Products In DB
                    </Stack>
                  ),
                  NoResultsOverlay: () => (
                    <Stack
                      height="100%"
                      alignItems="center"
                      justifyContent="center"
                    >
                      Local filter returns no result
                    </Stack>
                  ),
                }}
                componentsProps={{
                  toolbar: {
                    setRows,
                    setRowModesModel,
                    // printOptions: { disableToolbarButton: true },
                  },
                }}
                experimentalFeatures={{ newEditingApi: true }}
              />
              {/* </Box> */}
            </div>
          </div>
        </div>
      ) : (
        /* <DataGrid
            rows={rows}
            columns={columns}
            experimentalFeatures={{ newEditingApi: true }}
            onCellKeyDown={handleCellKeyDown}
            cellModesModel={cellModesModel}
            components={{
              Toolbar: EditToolbar,
            }}
            componentsProps={{
              toolbar: {
                cellMode,
                selectedCellParams,
                setSelectedCellParams,
                cellModesModel,
                setCellModesModel,
              },
              cell: {
                onFocus: handleCellFocus,
              },
            }}
            // experimentalFeatures={{ newEditingApi: true }}
          /> */
        // </div>
        <>
          <h1>WELCOME!</h1>
          <Loader />
        </>
      )}
    </>
  );
}

export default Admin;
