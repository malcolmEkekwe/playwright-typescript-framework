const main = document.querySelector("#main");
const nav = document.querySelector("#navigation");
const usd = (cents) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
let products = [];
let basket = null;
let busy = false;

async function api(path, method = "GET", data) {
  const response = await fetch("/api" + path, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}
function status(message) {
  document.querySelector('[role="status"]').textContent = message;
}
function alert(message) {
  document.querySelector('[role="alert"]').textContent = message;
}
function content(html) {
  main.innerHTML =
    html +
    '<div role="alert"></div><div role="status" aria-live="polite"></div>';
}
function navRender() {
  nav.innerHTML = basket
    ? '<button class="secondary" data-action="shop">Shop</button><button class="secondary" data-action="cart">Cart (' +
      basket.lines.reduce((n, line) => n + line.quantity, 0) +
      ')</button><button class="secondary" data-action="logout">Sign out</button>'
    : "";
}
function login() {
  basket = null;
  navRender();
  content(
    '<section class="panel login"><p class="eyebrow">Member access</p><h1>Sign in</h1><p>Enter your account details to shop.</p><form id="login"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username" required><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required><button type="submit">Sign in</button></form></section>',
  );
}
async function shop() {
  if (!products.length) products = (await api("/products")).products;
  content(
    '<p class="eyebrow">Essentials collection</p><h1>Made for the everyday.</h1><p>Thoughtful gear, straightforward pricing.</p><section aria-label="Product catalogue" class="grid">' +
      products
        .map(
          (item) =>
            '<article class="panel product" aria-label="' +
            escape(item.name) +
            '"><h2>' +
            escape(item.name) +
            "</h2><p>" +
            escape(item.description) +
            '</p><span class="price">' +
            usd(item.priceCents) +
            '</span><button data-action="add" data-id="' +
            item.id +
            '" ' +
            (item.stock === 0 ? "disabled" : "") +
            ">" +
            (item.stock === 0 ? "Out of stock" : "Add to cart") +
            "</button></article>",
        )
        .join("") +
      "</section>",
  );
  navRender();
}
function totals(t) {
  return (
    '<dl aria-label="Order summary">' +
    [
      ["Subtotal", t.subtotalCents],
      ["Discount", t.discountCents],
      ["Shipping", t.shippingCents],
      ["Total", t.totalCents],
    ]
      .map(
        ([label, amount]) =>
          '<div class="total-row"><dt>' +
          label +
          '</dt><dd data-testid="' +
          label.toLowerCase() +
          '">' +
          usd(amount) +
          "</dd></div>",
      )
      .join("") +
    "</dl>"
  );
}
function cart() {
  const lines = basket.lines
    .map((line) => {
      const product = products.find((item) => item.id === line.productId);
      return (
        '<article class="line" aria-label="' +
        escape(product.name) +
        '"><div><h2>' +
        escape(product.name) +
        "</h2><span>" +
        usd(product.priceCents * line.quantity) +
        '</span></div><div class="quantity"><button class="secondary" data-action="decrease" data-id="' +
        product.id +
        '" aria-label="Decrease ' +
        escape(product.name) +
        ' quantity">−</button><span>Qty: <span data-testid="quantity">' +
        line.quantity +
        '</span></span><button class="secondary" data-action="add" data-id="' +
        product.id +
        '" aria-label="Increase ' +
        escape(product.name) +
        ' quantity" ' +
        (line.quantity >= product.stock ? "disabled" : "") +
        '>+</button><button class="secondary" data-action="remove" data-id="' +
        product.id +
        '">Remove</button></div></article>'
      );
    })
    .join("");
  content(
    '<h1>Your cart</h1><div class="layout"><section class="panel" aria-label="Cart items">' +
      (lines || "<p>Your cart is empty.</p>") +
      '</section><section class="panel"><h2>Order summary</h2><form id="coupon"><label for="code">Promo code</label><input id="code" name="code" value="' +
      escape(basket.coupon ?? "") +
      '"><button type="submit" class="secondary">Apply</button></form>' +
      totals(basket.totals) +
      '<button data-action="checkout" ' +
      (!basket.lines.length ? "disabled" : "") +
      ">Checkout</button></section></div>",
  );
  navRender();
}
function checkout() {
  content(
    '<h1>Checkout</h1><div class="layout"><form id="checkout" class="panel"><h2>Shipping information</h2><label for="name">Full name</label><input name="name" id="name" required><label for="address">Street address</label><input name="address" id="address" required><label for="postal">Postal code</label><input name="postal" id="postal" required><button type="submit">Place order</button></form><section class="panel"><h2>Order summary</h2>' +
      totals(basket.totals) +
      "</section></div>",
  );
}
function confirmation(order) {
  content(
    '<section class="panel confirmation"><p class="eyebrow">Order confirmed</p><h1>Thank you, ' +
      escape(order.shippingName) +
      '.</h1><p>Order reference: <strong data-testid="order-id">' +
      escape(order.id) +
      "</strong></p>" +
      totals(order.totals) +
      '<button data-action="shop">Continue shopping</button></section>',
  );
  navRender();
}
async function changeItem(id, action) {
  const existing =
    basket.lines.find((line) => line.productId === id)?.quantity ?? 0;
  const quantity =
    action === "remove"
      ? 0
      : action === "decrease"
        ? Math.max(0, existing - 1)
        : existing + 1;
  basket = await api("/cart/items", "PUT", { productId: id, quantity });
  if (main.querySelector('[aria-label="Cart items"]')) cart();
  else navRender();
  status("Cart updated");
}
async function perform(work) {
  if (busy) return;
  busy = true;
  alert("");
  try {
    await work();
  } catch (error) {
    alert(error.message);
  } finally {
    busy = false;
  }
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  void perform(async () => {
    if (action === "shop") await shop();
    else if (action === "cart") cart();
    else if (action === "checkout") checkout();
    else if (action === "logout") {
      await api("/logout", "POST");
      login();
    } else await changeItem(button.dataset.id, action);
  });
});
document.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  void perform(async () => {
    if (event.target.id === "login") {
      await api("/login", "POST", data);
      basket = await api("/cart");
      await shop();
    } else if (event.target.id === "coupon") {
      basket = await api("/cart/coupon", "POST", data);
      cart();
      status("Promo code applied");
    } else if (event.target.id === "checkout") {
      const order = await api("/checkout", "POST", data);
      basket = await api("/cart");
      confirmation(order);
    }
  });
});

async function boot() {
  try {
    basket = await api("/cart");
    await shop();
  } catch {
    login();
  }
}
void boot();
