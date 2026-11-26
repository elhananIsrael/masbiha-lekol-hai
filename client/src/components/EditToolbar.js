import AddIcon from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import {
  GridRowModes,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  useGridApiContext,
  useGridSelector,
  gridPageCountSelector,
  gridPageSizeSelector,
} from "@mui/x-data-grid";

function EditToolbar(props) {
  const { setRows, setRowModesModel } = props;
  const apiRef = useGridApiContext();
  const pageCount = useGridSelector(apiRef, gridPageCountSelector);
  const pageSize = useGridSelector(apiRef, gridPageSizeSelector);

  const handleClick = () => {
    const id = `temp-${Date.now()}`;
    setRows((oldRows) => [
      ...oldRows,
      {
        id,
        title: "",
        price: 0,
        description: "",
        category: "electronics",
        image: "",
        rate: 0,
        count: 0,
        isNew: true,
      },
    ]);
    setRowModesModel((oldModel) => ({
      ...oldModel,
      [id]: { mode: GridRowModes.Edit, fieldToFocus: "title" },
    }));

    if (apiRef.current.getRowsCount() === pageSize) {
      apiRef.current.setPage(1);
    } else if (pageCount > 0) {
      apiRef.current.setPage(pageCount - 1);
    }

    const scroller = document.querySelector(".MuiDataGrid-virtualScroller");
    if (scroller) {
      scroller.scrollTo(0, scroller.scrollHeight);
    }
  };

  return (
    <GridToolbarContainer>
      <GridToolbarColumnsButton />
      <GridToolbarFilterButton />
      <GridToolbarDensitySelector />
      <GridToolbarExport
        printOptions={{
          disableToolbarButton: true,
        }}
      />
      <Button color="primary" startIcon={<AddIcon />} onClick={handleClick}>
        Add record
      </Button>
    </GridToolbarContainer>
  );
}

export default EditToolbar;
