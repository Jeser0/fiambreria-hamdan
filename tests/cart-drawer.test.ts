import assert from "node:assert/strict";
import test from "node:test";
import type { CatalogProduct } from "../src/data/catalog";
import { adjustCartQuantity, cartModeFromLocation } from "../src/lib/cart-drawer";

const product = (category: CatalogProduct["category"]): CatalogProduct => ({ id: "quantity-control", name: "Quantity control", category, active: true });

test("drawer resolves modes from storefront, checkout and centralized URLs without matching unrelated routes", () => {
  assert.equal(cartModeFromLocation("/tienda"), "minorista");
  assert.equal(cartModeFromLocation("/tienda", "?modo=mayorista&categoria=todos"), "mayorista");
  assert.equal(cartModeFromLocation("/minorista"), "minorista");
  assert.equal(cartModeFromLocation("/mayorista"), "mayorista");
  assert.equal(cartModeFromLocation("/pedido/minorista"), "minorista");
  assert.equal(cartModeFromLocation("/pedido/mayorista"), "mayorista");
  assert.equal(cartModeFromLocation("/"), null);
  assert.equal(cartModeFromLocation("/mayorista-falso"), null);
});

test("drawer controls keep packaged quantities whole, positive and within the existing bound", () => {
  for (const category of ["sandwich-x4", "sandwich-x8", "pizzas"] as const) {
    const item = product(category);
    assert.equal(adjustCartQuantity("1", item, 1), "2");
    assert.equal(adjustCartQuantity("2", item, -1), "1");
    assert.equal(adjustCartQuantity("1", item, -1), "1");
    assert.equal(adjustCartQuantity("1.5", item, 1), "2");
    assert.equal(adjustCartQuantity("1.5", item, -1), "1");
    assert.equal(adjustCartQuantity("999999", item, 1), "999999");
  }
});

test("drawer controls preserve allowed decimal precision without inventing weight or pack rules", () => {
  for (const category of ["quesos", "fiambres"] as const) {
    const item = product(category);
    assert.equal(adjustCartQuantity("0,125", item, 1), "1.125");
    assert.equal(adjustCartQuantity("1.125", item, -1), "0.125");
    assert.equal(adjustCartQuantity("0.125", item, -1), "0.125");
    assert.equal(adjustCartQuantity("2.001", item, -1), "1.001");
    assert.equal(adjustCartQuantity("999998.5", item, 1), "999998.5");
  }
});

test("an invalid or empty manually entered quantity can be repaired by increment without permitting zero", () => {
  const item = product("pizzas");
  for (const raw of ["", "abc", "0", "-2", "1e3"]) {
    assert.equal(adjustCartQuantity(raw, item, 1), "1");
    assert.equal(adjustCartQuantity(raw, item, -1), raw);
  }
});
