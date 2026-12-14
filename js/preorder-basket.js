import { getAccraClock } from "./bakery-schedule.js";

const priceNumber = new Intl.NumberFormat("en-GH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPreorderPrice(pesewas) {
  return `GH₵\u00a0${priceNumber.format(pesewas / 100)}`;
}

export function renderOrderTotals(summary, items) {
  let quantity = 0;
  let total = 0;
  for (const item of items) {
    quantity += item.quantity;
    total += item.quantity * item.unitPrice;
  }
  summary.querySelector("[data-order-count]").textContent = quantity;
  summary.querySelector("[data-order-total]").textContent =
    formatPreorderPrice(total);
}

export function renderOrderItems(list, items, catalog) {
  list.replaceChildren(
    ...items.map(({ key, bake, quantity, unitPrice }) => {
      const row = document.createElement("li");
      const name = document.createElement("span");
      const count = document.createElement("strong");
      const price = document.createElement("span");
      name.className = "order-item-name";
      name.textContent = bake;
      count.textContent = `× ${quantity}`;
      price.textContent = formatPreorderPrice(quantity * unitPrice);
      const image = catalog.get(key).row.querySelector("img").cloneNode();
      image.sizes = "44px";
      row.append(image, name, count, price);
      return row;
    }),
  );
}

export function setupPreorderBasket(form, onChange) {
  const today = getAccraClock().date.toISOString().slice(0, 10);
  const offers = JSON.parse(
    document.querySelector("#preorder-catalog").textContent,
  ).filter(({ season }) => season.kind === "year-round" || season.end >= today);
  const list = form.querySelector(".preorder-bakes");
  const template = form.querySelector("#bake-option-template");
  const cart = form.querySelector(".preorder-cart-items");
  const cartTemplate = form.querySelector("#cart-bake-template");
  const maxQuantity = Number(cartTemplate.content.querySelector("input").max);
  const openCatalog = form.querySelector("[data-open-bakes]");
  const totals = form.querySelector(".preorder-order-totals");
  const empty = form.querySelector(".preorder-cart-empty");
  const catalog = new Map();

  if (!offers.length) {
    empty.textContent = "No bakes are available for preorder.";
    form.querySelector('[type="submit"]').disabled = true;
  }

  function render(bake) {
    const {
      quantity,
      unitPrice,
      input,
      row,
      option,
      increase,
      decrease,
      lineTotal,
    } = bake;
    input.value = quantity;
    row.hidden = quantity === 0;
    option.hidden = quantity > 0;
    decrease.disabled = quantity <= 1;
    lineTotal.textContent = formatPreorderPrice(quantity * unitPrice);
    increase.disabled = quantity >= maxQuantity;
  }

  function getItems() {
    return [...catalog.values()]
      .filter(({ quantity }) => quantity > 0)
      .map(({ key, name, quantity, unitPrice }) => ({
        key,
        bake: name,
        quantity,
        unitPrice,
      }));
  }

  function renderSummary() {
    const items = getItems();
    openCatalog.disabled = items.length === catalog.size;
    empty.hidden = items.length > 0;
    renderOrderTotals(totals, items);
  }

  function setQuantity(bake, quantity) {
    const changed = bake.quantity !== quantity;
    const focus = document.activeElement;
    bake.quantity = quantity;
    render(bake);
    if (changed) renderSummary();
    if (bake.row.contains(focus) && quantity === 0) openCatalog.focus();
    if (focus === bake.increase && bake.increase.disabled) bake.input.focus();
    if (focus === bake.decrease && bake.decrease.disabled) bake.input.focus();
    if (changed) onChange();
  }

  for (const offer of offers) {
    const { key, name, id } = offer;
    const card = document.getElementById("bake-" + id);
    const option = template.content.firstElementChild.cloneNode(true);
    const row = cartTemplate.content.firstElementChild.cloneNode(true);
    const thumbnail = card.querySelector("img");
    for (const [element, sizes] of [
      [option, "48px"],
      [row, "72px"],
    ]) {
      const image = element.querySelector("img");
      image.src = thumbnail.src;
      image.srcset = thumbnail.srcset;
      image.sizes = sizes;
    }
    option.querySelector(".bake-card-name").textContent = name;
    const price = document.createElement("small");
    price.textContent = formatPreorderPrice(offer.unitPrice);
    option.querySelector(".bake-card").append(price);
    price.id = "price-" + key;
    row.querySelector(".cart-bake-name").textContent = name;
    const add = option.querySelector(".bake-card");
    add.setAttribute("aria-label", "Add " + name);
    add.setAttribute("aria-describedby", price.id);
    const lineTotal = row.querySelector(".cart-bake-total");
    const remove = row.querySelector(".cart-bake-remove");
    const stepper = row.querySelector(".bake-quantity");
    const input = stepper.querySelector("input");
    const decrease = stepper.querySelector('[data-quantity-step="-1"]');
    const increase = stepper.querySelector('[data-quantity-step="1"]');

    stepper.setAttribute("aria-label", `Adjust ${name} quantity`);
    input.setAttribute("aria-label", `Quantity for ${name}`);
    decrease.setAttribute("aria-label", `Decrease ${name} quantity`);
    increase.setAttribute("aria-label", `Increase ${name} quantity`);
    remove.setAttribute("aria-label", `Remove ${name}`);

    const bake = {
      ...offer,
      maxQuantity,
      quantity: 0,
      option,
      decrease,
      lineTotal,
      row,
      input,
      increase,
    };
    catalog.set(key, bake);
    render(bake);
    list.append(option);
    cart.append(row);

    add.addEventListener("click", () => {
      list.closest("dialog").close();
      setQuantity(bake, 1);
      input.focus({ preventScroll: true });
    });
    remove.addEventListener("click", () => setQuantity(bake, 0));
    decrease.addEventListener("click", () =>
      setQuantity(bake, bake.quantity - 1),
    );
    increase.addEventListener("click", () =>
      setQuantity(bake, bake.quantity + 1),
    );
    input.addEventListener("input", () => {
      const value = input.valueAsNumber;
      if (Number.isInteger(value) && value > 0 && value <= maxQuantity)
        setQuantity(bake, value);
    });
    input.addEventListener("change", () => {
      const value = input.valueAsNumber;
      setQuantity(
        bake,
        Number.isFinite(value)
          ? Math.min(maxQuantity, Math.max(1, Math.trunc(value)))
          : bake.quantity,
      );
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      input.blur();
      input.focus();
    });
  }

  renderSummary();
  return {
    catalog,
    getItems,
    restore(items) {
      const quantities = new Map(
        items.map(({ key, quantity }) => [key, quantity]),
      );
      for (const bake of catalog.values()) {
        bake.quantity = quantities.get(bake.key) ?? 0;
        render(bake);
      }
      renderSummary();
    },
    add(key) {
      const bake = catalog.get(key);
      if (!bake) return;
      setQuantity(bake, Math.min(maxQuantity, bake.quantity + 1));
      bake.input.focus({ preventScroll: true });
    },
  };
}
