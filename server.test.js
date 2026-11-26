const assert = require("assert");
const { escapeRegex, validateProductPayload } = require("./server");

function runTests() {
  // escapeRegex tests
  assert.strictEqual(escapeRegex("shirt (XL)+?"), "shirt \\(XL\\)\\+\\?");
  assert.strictEqual(escapeRegex("a.*b"), "a\\.\\*b");

  // validateProductPayload POST validation tests
  const invalidPost = validateProductPayload({ title: "  ", price: -5 });
  assert.strictEqual(invalidPost.errors.length, 2);

  const validPost = validateProductPayload({
    title: "  Leather Jacket  ",
    price: "99.9",
    category: " men's clothing ",
    rating: { rate: 4.5, count: 12.8 },
  });
  assert.deepStrictEqual(validPost.errors, []);
  assert.strictEqual(validPost.data.title, "Leather Jacket");
  assert.strictEqual(validPost.data.price, 99.9);
  assert.strictEqual(validPost.data.category, "men's clothing");
  assert.deepStrictEqual(validPost.data.rating, { rate: 4.5, count: 12 });

  // validateProductPayload PUT partial validation tests
  const validPartial = validateProductPayload({ price: 42 }, { partial: true });
  assert.deepStrictEqual(validPartial.errors, []);
  assert.deepStrictEqual(validPartial.data, { price: 42 });

  const invalidRating = validateProductPayload(
    { rating: { rate: 7 } },
    { partial: true }
  );
  assert.strictEqual(invalidRating.errors.length, 1);

  console.log("All server validation tests passed.");
}

runTests();
