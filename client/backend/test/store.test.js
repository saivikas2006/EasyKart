import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import mongoose from "mongoose";
import { calculateTotals } from "../utils/pricing.js";
import Product from "../models/product.js";
import User from "../models/User.js";
import products from "../data/products.js";

test("the seed catalog has unique IDs, valid documents and local images", () => {
  assert.ok(products.length > 0);
  for (const field of ["id", "slug"]) {
    assert.equal(new Set(products.map((product) => product[field])).size, products.length);
  }
  for (const product of products) {
    assert.equal(new Product(product).validateSync(), undefined);
    for (const image of product.images) {
      if (image.startsWith("/")) {
        assert.ok(existsSync(new URL("../../public" + image, import.meta.url)), image);
      }
    }
  }
});

test("shipping threshold and GST rounding", () => {
  assert.equal(calculateTotals(0).totalAmount, 0);
  assert.equal(calculateTotals(998).shippingCharge, 99);
  assert.equal(calculateTotals(999).shippingCharge, 0);
  assert.equal(calculateTotals(999).gst, 180);
});

test("coupon limits and recalculation", () => {
  assert.equal(calculateTotals(50, "WELCOME200").totalAmount, 0);
  assert.equal(calculateTotals(998, "EASY100").discount, 0);
  assert.equal(calculateTotals(999, "EASY100").discount, 100);
  assert.equal(calculateTotals(2000, "SAVE10").discount, 200);
  assert.equal(calculateTotals(2000, "FREE100").discount, 0);
});

const testUri = process.env.TEST_MONGO_URI;
test(
  "local API shopping flow",
  { skip: !testUri && "Set TEST_MONGO_URI to run against local MongoDB" },
  async (t) => {
    const url = new URL(testUri);
    assert.equal(url.protocol, "mongodb:");
    assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
    const database = "easykart_test_" + randomUUID().replaceAll("-", "");
    url.pathname = "/" + database;
    process.env.MONGO_URI = url.href;
    process.env.JWT_SECRET = randomUUID();
    process.env.PORT = "0";
    const { server } = await import("../server.js");
    t.after(async () => {
      server.close();
      if (mongoose.connection.name === database) await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    });
    await t.test("a busy API port reports the conflict instead of reading a null address", () => {
      const port = String(server.address().port);
      const result = spawnSync(process.execPath, ["server.js"], {
        cwd: new URL("../", import.meta.url),
        env: { ...process.env, PORT: port, EASYKART_LOCAL: "0" },
        encoding: "utf8",
        timeout: 20000,
      });
      assert.equal(result.status, 1, result.stderr);
      assert.ok(result.stderr.includes("API port " + port + " is already in use"), result.stderr);
      assert.doesNotMatch(result.stderr, /TypeError|MongoDB connection failed/);
      assert.ok(server.listening);
    });

    const product = await Product.create(products[0]);
    async function request(path, { token, body, method = body ? "POST" : "GET", status = 200 } = {}) {
      const result = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify(body),
      });
      const data = await result.json();
      assert.equal(result.status, status, method + " " + path + " " + data.message);
      return data;
    }

    const profile = {
      name: "Test Buyer",
      mobile: "9000000001",
      email: "buyer@example.test",
      password: randomUUID(),
    };
    const { user } = await request("/auth/register", { body: profile, status: 201 });
    const { token } = await request("/auth/login", {
      body: { identifier: profile.email, password: profile.password },
    });
    const other = await request("/auth/register", {
      body: { ...profile, mobile: "9000000002", email: "other@example.test" },
      status: 201,
    });
    const productId = String(product._id);
    const cartPath = "/cart/" + user.id;

    await t.test("customer and admin access, including private profile fields", async () => {
      await request("/assistant", { body: { question: "What phone?" }, status: 401 });
      await request("/users", { status: 401 });
      await request("/users", { token, status: 403 });
      await request(cartPath, { token: other.token, status: 403 });
      await User.updateOne({ _id: other.user.id }, { role: "admin" });
      const { users } = await request("/users", { token: other.token });
      assert.equal(users.length, 2);
      assert.ok(users.every((record) => !("password" in record)));
    });

    await t.test("customers can save and update only their own store rating", async () => {
      const path = "/users/me/rating";
      await request(path, { status: 401 });
      const put = (rating, status = 200) => request(path, { token, method: "PUT", body: { rating }, status });
      for (const invalid of [0, 6, 2.5, "5"]) await put(invalid, 400);
      await put(3);
      await put(5);
      assert.equal((await request(path, { token })).rating, 5);
      assert.equal((await request(path, { token: other.token })).rating, null);
    });

    await t.test("literal search and wishlist entry removal", async () => {
      assert.equal((await request("/products/search?keyword=%5B")).products.length, 0);
      const { wishlist } = await request("/wishlist", { token, status: 201, body: { productId } });
      const path = "/wishlist/" + wishlist._id;
      await request(path, { method: "DELETE", token: other.token, status: 404 });
      await request(path, { method: "DELETE", token });
      assert.deepEqual((await request("/wishlist/" + user.id, { token })).wishlist, []);
    });

    await t.test("cart quantities persist and are limited by stock", async () => {
      const { cart } = await request("/cart", {
        token,
        status: 201,
        body: { productId, quantity: 3 },
      });
      const path = "/cart/" + cart._id;
      const put = { method: "PUT", token, body: { quantity: 2 } };
      await request(path, { ...put, token: other.token, status: 404 });
      for (const quantity of [0, -1, 1.5, product.stock + 1]) {
        await request(path, { ...put, body: { quantity }, status: 400 });
      }
      await request(path, put);
      assert.equal((await request(cartPath, { token })).cart[0].quantity, 2);
    });

    await t.test("Buy Now checks one product and leaves the saved cart untouched", async () => {
      const phone = await Product.create(products[1]);
      const item = { id: String(phone._id), quantity: 1, price: phone.price };
      const body = {
        shippingAddress: {
          fullName: profile.name, mobile: profile.mobile, addressLine1: "14 Example Lane",
          city: "Vadodara", state: "Gujarat", pincode: "390001",
        },
        paymentMethod: "COD",
        buyNow: true,
        reviewedItems: [item],
      };
      const before = (await request(cartPath, { token })).cart;
      await request("/checkout", { body, status: 401 });
      for (const reviewedItems of [
        [], [item, item], [{ ...item, quantity: 0 }], [{ ...item, quantity: 1.5 }],
        [{ ...item, quantity: phone.stock + 1 }], [{ ...item, price: 1 }],
      ]) {
        await request("/checkout", { token, body: { ...body, reviewedItems }, status: 400 });
      }
      await request("/checkout", { token, body: { ...body, totalAmount: 1 }, status: 400 });
      const { order } = await request("/checkout", { token, body, status: 201 });
      assert.equal(order.items.length, 1);
      assert.equal(order.items[0].product, item.id);
      assert.equal(order.totalAmount, calculateTotals(phone.price).totalAmount);
      assert.deepEqual((await request(cartPath, { token })).cart, before);
    });

    await t.test("checkout saves the address and clears only the purchased cart", async () => {
      const { address } = await request("/address", {
        token,
        status: 201,
        body: {
          fullName: profile.name,
          mobile: profile.mobile,
          houseNo: "14",
          area: "Example Lane",
          city: "Vadodara",
          state: "Gujarat",
          pincode: "390001",
        },
      });
      const body = { shippingAddress: address, paymentMethod: "COD", coupon: { code: "SAVE10" } };
      await request("/checkout", { token, body: { ...body, totalAmount: 1 }, status: 400 });
      const reviewedItems = [{ id: productId, quantity: 2, price: product.price }];
      await request("/checkout", {
        token,
        body: { ...body, reviewedItems: [{ ...reviewedItems[0], id: "different" }] },
        status: 400,
      });
      const { order } = await request("/checkout", { token, body: { ...body, reviewedItems }, status: 201 });
      assert.equal(order.totalAmount, calculateTotals(product.price * 2, "SAVE10").totalAmount);
      assert.equal(order.shippingAddress.addressLine1, "14, Example Lane");
      assert.equal(order.paymentStatus, "Pending");
      assert.deepEqual((await request(cartPath, { token })).cart, []);
      await request("/checkout", { token, body, status: 400 });
      await request("/orders/" + order._id, { token: other.token, status: 404 });
      const { orders } = await request("/orders/user/" + user.id, { token });
      assert.equal(orders.length, 2);
      assert.equal(orders.find((entry) => entry._id === order._id).items[0].product.slug, product.slug);
      const { orders: all } = await request("/orders/admin/all", { token: other.token });
      assert.ok(!("password" in all[0].user));
      await request("/orders/admin/" + order._id, {
        token: other.token,
        method: "PUT",
        body: { status: "Confirmed" },
      });
    });
  },
);
