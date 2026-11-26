import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import App from "./App";

const mockProducts = [
  {
    _id: "507f1f77bcf86cd799439011",
    title: "Test Backpack",
    price: 50,
    description: "Durable everyday backpack",
    category: "men's clothing",
    image: "https://example.com/backpack.jpg",
    rating: { rate: 4.5, count: 20 },
  },
  {
    _id: "507f1f77bcf86cd799439012",
    title: "Gold Ring",
    price: 120,
    description: "Classic ring",
    category: "jewelery",
    image: "https://example.com/ring.jpg",
    rating: { rate: 4.8, count: 10 },
  },
];

beforeEach(() => {
  localStorage.clear();
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve(mockProducts),
    })
  );
});

afterEach(() => {
  jest.resetAllMocks();
});

test("renders store header and loads products from API", async () => {
  render(<App />);

  expect(screen.getByText(/משביע לכל חי/i)).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByText("Test Backpack")).toBeInTheDocument();
    expect(screen.getByText("Gold Ring")).toBeInTheDocument();
  });
});

test("updates cart quantity in localStorage without mutating product API", async () => {
  render(<App />);

  await waitFor(() => {
    expect(screen.getByText("Test Backpack")).toBeInTheDocument();
  });

  const addButtons = screen.getAllByRole("button", { name: /increase quantity/i });
  // Default sort is Alphabetically A-Z, so "Gold Ring" (...012) appears first
  fireEvent.click(addButtons[0]);

  const stored = JSON.parse(localStorage.getItem("masbiha_cart_v1"));
  expect(stored).toEqual({ "507f1f77bcf86cd799439012": 1 });
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test("filters products by search input and resets filters", async () => {
  render(<App />);

  await waitFor(() => {
    expect(screen.getByText("Test Backpack")).toBeInTheDocument();
  });

  const searchInput = screen.getByLabelText(/search products/i);
  fireEvent.change(searchInput, { target: { value: "NonExistentItem" } });

  expect(
    screen.getByText(/no products match your current filters/i)
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /reset filters/i }));
  expect(screen.getByText("Test Backpack")).toBeInTheDocument();
});
