import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.HAMDAN_PLAYWRIGHT_MODULE ?? "playwright");
const base = process.env.HAMDAN_TEST_URL ?? "http://localhost:3000";
const output = process.env.HAMDAN_QA_OUTPUT ?? ".qa-output/store-redesign";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.HAMDAN_BROWSER_CHANNEL ? { channel: process.env.HAMDAN_BROWSER_CHANNEL } : {}),
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const cards = () => page.locator(".product-card");
const search = () => page.getByRole("searchbox");
const subcategories = () => page.getByRole("navigation", { name: "Filtrar por subcategoría" });
const drawer = () => page.locator("#global-cart-drawer");
const proceed = () => drawer().getByRole("button", { name: "Continuar pedido" });
const money = (value) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value).replace(/\s/g, "");

async function go(path) {
  const response = await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  assert.equal(response.status(), 200);
}

async function choose(label) {
  await page.getByRole("button", { name: `Filtrar por ${label}`, exact: true }).click();
}

async function openCart(mode) {
  await page.getByRole("button", { name: `Abrir mi carrito de la tienda ${mode}`, exact: true }).click();
  await drawer().waitFor({ state: "visible" });
  await drawer().getByRole("textbox").first().waitFor();
}

async function closeCart() {
  await page.keyboard.press("Escape");
  await drawer().waitFor({ state: "hidden" });
}

try {
  const response = await page.request.get(`${base}/api/catalog`);
  assert.equal(response.status(), 200);
  const catalog = await response.json();
  const retailFiambres = catalog.products.filter((product) => product.category === "fiambres" && typeof product.retailPrice === "number");
  await go("/tienda");
  assert.equal(await cards().count(), 0, "Category selection remains explicit");
  await choose("Fiambres");
  assert.equal(await cards().count(), retailFiambres.length);
  assert.deepEqual(await subcategories().getByRole("button").allTextContents(), ["Todos", "Jamones", "Salames", "Mortadelas", "Bondiolas", "Pancetas", "Paletas"]);
  await subcategories().getByRole("button", { name: "Jamones", exact: true }).click();
  assert.ok(new URL(page.url()).searchParams.get("subcategoria") === "jamones");
  assert.equal(await subcategories().getByRole("button", { name: "Jamones", exact: true }).getAttribute("aria-pressed"), "true");
  assert.ok((await cards().locator("h3").allTextContents()).every((name) => /jamón|pata de cerdo/i.test(name)));
  await search().fill("paladini");
  assert.ok((await cards().locator("h3").allTextContents()).every((name) => /paladini/i.test(name)));
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await search().inputValue(), "paladini");
  assert.equal(await subcategories().getByRole("button", { name: "Jamones", exact: true }).getAttribute("aria-pressed"), "true");
  await search().fill("");
  await subcategories().getByRole("button", { name: "Mortadelas", exact: true }).click();
  assert.ok((await cards().locator("h3").allTextContents()).every((name) => /mortadela/i.test(name)));
  await page.goBack({ waitUntil: "networkidle" });
  assert.equal(await subcategories().getByRole("button", { name: "Jamones", exact: true }).getAttribute("aria-pressed"), "true");
  await search().fill("jamon");
  assert.ok(await cards().count() > 0, "Search handles accents");
  await search().fill("producto inexistente xyz");
  assert.equal(await cards().count(), 0);
  await page.getByText("No encontramos ese producto", { exact: true }).waitFor();
  await search().fill("");
  await choose("Quesos y lácteos");
  assert.equal(new URL(page.url()).searchParams.has("subcategoria"), false);
  assert.equal(await subcategories().getByRole("button", { name: "Todos", exact: true }).getAttribute("aria-pressed"), "true");
  await go("/tienda?categoria=fiambres&subcategoria=invalida");
  assert.equal(await cards().count(), retailFiambres.length, "Unknown subcategories do not hide products");
  await page.getByRole("navigation", { name: "Ruta del catálogo" }).getByRole("button", { name: "Tienda", exact: true }).click();
  assert.equal(await cards().count(), catalog.products.filter((product) => typeof product.retailPrice === "number").length);

  const sandwich = catalog.products.find((product) => product.category === "sandwich-x4" && typeof product.retailPrice === "number" && typeof product.wholesalePrice === "number");
  assert.ok(sandwich);
  await choose("Sándwich x4");
  const productCard = page.locator(`article[id="${sandwich.id}"]`);
  await productCard.getByRole("button").click();
  assert.equal(await page.locator("#carrito, .mobile-cart-dock").count(), 0, "Permanent catalog order panel is removed");
  assert.ok(await productCard.getByRole("button").getAttribute("aria-pressed") === "true");
  await openCart("minorista");
  const retailQuantity = drawer().getByRole("textbox");
  assert.equal(await retailQuantity.inputValue(), "1");
  await drawer().getByRole("button", { name: /Aumentar cantidad/ }).click();
  assert.equal(await retailQuantity.inputValue(), "2");
  await retailQuantity.fill("1.5");
  assert.equal(await proceed().isDisabled(), true, "Packages require whole quantities");
  await retailQuantity.fill("3");
  assert.equal((await drawer().locator('[data-testid="drawer-total"]').textContent()).replace(/\s/g, ""), money(sandwich.retailPrice * 3));
  assert.equal(await proceed().isEnabled(), true);
  await proceed().click();
  await page.waitForURL("**/pedido/minorista");
  await page.getByRole("heading", { name: "Tu pedido", exact: true }).waitFor();
  assert.equal(await page.locator(`#quantity-${sandwich.id}`).inputValue(), "3");

  for (const [category, minimum] of [["sandwich-x4", 20], ["sandwich-x8", 40], ["pizzas", 20]]) {
    await page.evaluate(() => {
      localStorage.removeItem("hamdan-mayorista-selection");
      localStorage.removeItem("hamdan-mayorista-quantities");
    });
    await go(`/tienda?modo=mayorista&categoria=${category}`);
    const product = catalog.products.find((item) => item.category === category && typeof item.wholesalePrice === "number");
    await page.locator(`article[id="${product.id}"]`).getByRole("button").click();
    await openCart("mayorista");
    assert.equal(await proceed().isDisabled(), true, `Minimum is enforced for ${category}`);
    const quantity = drawer().getByRole("textbox");
    await quantity.fill(String(minimum - 1));
    assert.equal(await proceed().isDisabled(), true);
    await quantity.fill(String(minimum));
    assert.equal(await proceed().isEnabled(), true);
    assert.equal((await drawer().locator('[data-testid="drawer-total"]').textContent()).replace(/\s/g, ""), money(product.wholesalePrice * minimum));
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("hamdan-minorista-quantities")));
    assert.equal(stored[sandwich.id], "3", "Retail quantities stay separate");
    await drawer().getByRole("button", { name: /Eliminar / }).click();
    await drawer().getByText("Tu carrito está vacío", { exact: true }).waitFor();
    await closeCart();
  }

  await go("/tienda?modo=minorista&categoria=sandwich-x4");
  await page.locator("main > header").getByRole("button", { name: /Mi carrito/ }).click();
  await drawer().getByRole("textbox").waitFor();
  assert.equal(await drawer().getByRole("textbox").inputValue(), "3");
  await closeCart();
  assert.equal(await page.locator("main > header [data-cart-trigger]").evaluate((button) => button === document.activeElement), true);

  for (const path of ["/minorista?categoria=fiambres", "/mayorista?categoria=fiambres"]) {
    await go(path);
    assert.ok(await cards().count() > 0);
    assert.equal(await page.locator("#carrito").count(), 0);
  }

  for (const width of [320, 390, 600, 707, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1100 });
    await go("/tienda?categoria=fiambres");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `No overflow at ${width}px`);
    const sidebar = await subcategories().evaluate((nav) => getComputedStyle(nav).flexDirection);
    assert.equal(sidebar, width < 600 ? "row" : "column");
    const proportions = await cards().first().locator(".product-media").boundingBox();
    assert.ok(Math.abs(proportions.width - proportions.height) < 1, "Square photography");
    assert.equal(await cards().first().locator("img").evaluate((image) => getComputedStyle(image).objectFit), "contain");
    await page.screenshot({ path: `${output}/verified-${width}.png` });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await cards().first().evaluate((card) => getComputedStyle(card.parentElement).animationName), "none");
  assert.deepEqual(errors, []);
  console.log("PASS: real catalog, category/subcategory/search/history filters, global cart, quantity validation, checkout, independent modes, all three wholesale minimums, responsive layout and reduced motion.");
} finally {
  await browser.close();
}
