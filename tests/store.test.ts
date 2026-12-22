import fs from "fs";
import os from "os";
import path from "path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

let addToCart: typeof import("../lib/cart").addToCart;
let getCartCount: typeof import("../lib/cart").getCartCount;
let listProducts: typeof import("../lib/db").listProducts;
let closeDb: typeof import("../lib/db").closeDb;
let authenticate: typeof import("../lib/auth").authenticate;
let createOrder: typeof import("../lib/orders").createOrder;
let getOrder: typeof import("../lib/orders").getOrder;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rangbaaz-"));

beforeAll(async () => {
  process.env.RB_DB_PATH = path.join(dir, "store.sqlite");
  process.env.RB_WRITE_ASSETS = "0";
  vi.resetModules();
  const cart = await import("../lib/cart");
  const db = await import("../lib/db");
  const auth = await import("../lib/auth");
  const orders = await import("../lib/orders");
  addToCart = cart.addToCart;
  getCartCount = cart.getCartCount;
  listProducts = db.listProducts;
  closeDb = db.closeDb;
  authenticate = auth.authenticate;
  createOrder = orders.createOrder;
  getOrder = orders.getOrder;
});

afterAll(() => {
  closeDb?.();
  fs.rmSync(dir, { recursive: true, force: true });
});

describe("local store", () => {
  it("increases the cart count when a product is added", () => {
    const product = listProducts().find((item) => item.section === "men" && item.sizes.includes("M"));
    expect(product).toBeTruthy();
    expect(getCartCount("guest:test")).toBe(0);
    const added = addToCart("guest:test", { productId: product!.id, size: "M", color: product!.colors[0].name.en, qty: 1 });
    expect(added.ok).toBe(true);
    if (added.ok) expect(added.count).toBe(1);
    expect(getCartCount("guest:test")).toBe(1);
  });

  it("signs in the demo admin and places a mock order", () => {
    const auth = authenticate("admin@rangbaaz.local", "Rangbaaz#Demo1");
    expect(auth.ok).toBe(true);
    if (!auth.ok) return;
    expect(auth.user.role).toBe("admin");
    const product = listProducts().find((item) => item.pricePaise >= 299900 && item.stock > 0);
    expect(product).toBeTruthy();
    addToCart("user:order", { productId: product!.id, size: product!.sizes[0], color: product!.colors[0].name.en, qty: 1 });
    const order = createOrder({
      ownerKey: "user:order",
      userId: auth.user.id,
      email: "buyer@example.com",
      name: "Demo Buyer",
      phone: "9876543210",
      address: "18 Colour Street",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500034",
      paymentMethod: "upi",
      promoCode: "FESTIVE500",
    });
    expect(order.publicId).toMatch(/^RB/);
    expect(order.totalPaise).toBeLessThan(product!.pricePaise);
    const saved = getOrder(order.publicId);
    expect(saved?.paymentMethod).toBe("upi");
    expect(saved?.phone).toBe("9876543210");
    expect(getCartCount("user:order")).toBe(0);
  });
});
