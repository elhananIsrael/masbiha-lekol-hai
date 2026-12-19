const assert = require("assert");
const {
  escapeRegex,
  validateProductPayload,
  resolveMongoConfig,
  formatMongoError,
} = require("./server");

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

  // resolveMongoConfig tests
  const localCfg = resolveMongoConfig({});
  assert.strictEqual(localCfg.source, "local_default");
  assert.strictEqual(localCfg.url, "mongodb://localhost:27017/masbiha_lekol_hay");

  const dbCfg = resolveMongoConfig({
    DB_USER: "alice",
    DB_PASS: "p@ss:word/1",
    DB_HOST: "cluster0.example.mongodb.net",
    DB_NAME: "shopdb",
  });
  assert.strictEqual(dbCfg.source, "DB_*");
  assert.strictEqual(
    dbCfg.url,
    "mongodb+srv://alice:p%40ss%3Aword%2F1@cluster0.example.mongodb.net/shopdb?retryWrites=true&w=majority"
  );
  assert.strictEqual(dbCfg.warnings.length, 0);

  const encodedPassCfg = resolveMongoConfig({
    DB_USER: "alice",
    DB_PASS: "p%40ss",
    DB_HOST: "cluster0.example.mongodb.net",
    DB_NAME: "shopdb",
  });
  assert.strictEqual(encodedPassCfg.warnings.length, 1);

  const bothCfg = resolveMongoConfig({
    MONGO_URL: "mongodb://mongo:27017/testdb",
    DB_HOST: "cluster0.example.mongodb.net",
  });
  assert.strictEqual(bothCfg.source, "MONGO_URL");
  assert.strictEqual(bothCfg.warnings.length, 1);

  assert.throws(
    () => resolveMongoConfig({ DB_HOST: "cluster0.example.mongodb.net" }),
    /missing DB_USER, DB_PASS, DB_NAME/
  );

  // formatMongoError tests (no secret leakage + detailed diagnostics)
  const fakeErr = new Error(
    "Failed connecting to mongodb+srv://alice:supersecret@cluster0.mongodb.net/shopdb"
  );
  fakeErr.name = "MongooseServerSelectionError";
  fakeErr.code = "ETIMEOUT";
  fakeErr.cause = { name: "Error", code: "ENOTFOUND", message: "dns fail" };
  fakeErr.reason = {
    servers: new Map([
      [
        "shard-00.mongodb.net:27017",
        { type: "Unknown", error: new Error("socket closed") },
      ],
    ]),
  };
  const formatted = formatMongoError(fakeErr);
  assert.strictEqual(formatted.name, "MongooseServerSelectionError");
  assert.strictEqual(formatted.code, "ETIMEOUT");
  assert.strictEqual(formatted.cause.code, "ENOTFOUND");
  assert.strictEqual(formatted.servers["shard-00.mongodb.net:27017"].type, "Unknown");
  assert.ok(!JSON.stringify(formatted).includes("supersecret"));
  assert.ok(formatted.message.includes("<redacted>@"));

  console.log("All server validation tests passed.");
}

runTests();
