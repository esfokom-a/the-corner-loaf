import type { OrderItem } from "./preorder-model";
import type { preorderCatalog } from "./menu-renderer";

type CatalogOffer = ReturnType<typeof preorderCatalog>[number];
type BasketEntry = CatalogOffer & {
  maxQuantity: number;
  quantity: number;
  row: HTMLElement;
  option: HTMLElement;
  decrease: HTMLButtonElement;
  increase: HTMLButtonElement;
  lineTotal: HTMLElement;
  input: HTMLInputElement;
};

function isOffer(value: unknown): value is CatalogOffer {
  if (!value || typeof value !== "object" || !("season" in value)) return false;
  const { season } = value;
  return (
    "key" in value &&
    typeof value.key === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "id" in value &&
    typeof value.id === "string" &&
    "unitPrice" in value &&
    typeof value.unitPrice === "number" &&
    Number.isSafeInteger(value.unitPrice) &&
    value.unitPrice > 0 &&
    "days" in value &&
    Array.isArray(value.days) &&
    value.days.length > 0 &&
    value.days.every((day) => Number.isInteger(day) && day >= 1 && day <= 6) &&
    typeof season === "object" &&
    season !== null &&
    "kind" in season &&
    (season.kind === "year-round" ||
      (season.kind === "seasonal" &&
        "start" in season &&
        typeof season.start === "string" &&
        "end" in season &&
        typeof season.end === "string" &&
        season.start <= season.end))
  );
}

function cloneRow(template: HTMLTemplateElement) {
  const row = template.content.firstElementChild?.cloneNode(true);
  if (!(row instanceof HTMLElement))
    throw new Error("Invalid template: " + template.id);
  return row;
}
import { required } from "./dom";
import { getAccraClock } from "./bakery-schedule.js";

const priceNumber = new Intl.NumberFormat("en-GH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatPreorderPrice(pesewas: number) {
  return `GH₵\u00a0${priceNumber.format(pesewas / 100)}`;
}

export function renderOrderTotals(summary: HTMLElement, items: OrderItem[]) {
  let quantity = 0;
  let total = 0;
  for (const item of items) {
    quantity += item.quantity;
    total += item.quantity * item.unitPrice;
  }
  required(summary, "[data-order-count]").textContent = String(quantity);
  required(summary, "[data-order-total]").textContent =
    formatPreorderPrice(total);
}

export function renderOrderItems(
  list: HTMLElement,
  items: OrderItem[],
  catalog: ReadonlyMap<string, BasketEntry>,
) {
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
      const entry = catalog.get(key);
      if (!entry) throw new Error("Unknown offer: " + key);
      const image = required(entry.row, "img", HTMLImageElement).cloneNode();
      if (!(image instanceof HTMLImageElement))
        throw new Error("Missing thumbnail");
      image.sizes = "44px";
      row.append(image, name, count, price);
      return row;
    }),
  );
}

export function setupPreorderBasket(
  form: HTMLFormElement,
  onChange: () => void,
) {
  const today = getAccraClock().date.toISOString().slice(0, 10);
  const data: unknown = JSON.parse(
    required(document, "#preorder-catalog").textContent,
  );
  if (!Array.isArray(data) || !data.every(isOffer))
    throw new Error("Invalid preorder catalogue");
  const offers = data.filter(
    ({ season }) => season.kind === "year-round" || season.end >= today,
  );
  const list = required(form, ".preorder-bakes");
  const template = required(form, "#bake-option-template", HTMLTemplateElement);
  const cart = required(form, ".preorder-cart-items");
  const cartTemplate = required(
    form,
    "#cart-bake-template",
    HTMLTemplateElement,
  );
  const maxQuantity = Number(
    required(cartTemplate.content, "input", HTMLInputElement).max,
  );
  const openCatalog = required(form, "[data-open-bakes]", HTMLButtonElement);
  const totals = required(form, ".preorder-order-totals");
  const empty = required(form, ".preorder-cart-empty");
  const catalog = new Map<string, BasketEntry>();

  if (!offers.length) {
    empty.textContent = "No bakes are available for preorder.";
    required(form, '[type="submit"]', HTMLButtonElement).disabled = true;
  }

  function render(bake: BasketEntry) {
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
    input.value = String(quantity);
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

  function setQuantity(bake: BasketEntry, quantity: number) {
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
    if (!card) throw new Error("Missing card: " + id);
    const option = cloneRow(template);
    const row = cloneRow(cartTemplate);
    const thumbnail = required(card, "img", HTMLImageElement);
    for (const [element, sizes] of [
      [option, "48px"],
      [row, "72px"],
    ] as const) {
      const image = required(element, "img", HTMLImageElement);
      image.src = thumbnail.src;
      image.srcset = thumbnail.srcset;
      image.sizes = sizes;
    }
    required(option, ".bake-card-name").textContent = name;
    const price = document.createElement("small");
    price.textContent = formatPreorderPrice(offer.unitPrice);
    required(option, ".bake-card").append(price);
    price.id = "price-" + key;
    required(row, ".cart-bake-name").textContent = name;
    const add = required(option, ".bake-card");
    add.setAttribute("aria-label", "Add " + name);
    add.setAttribute("aria-describedby", price.id);
    const lineTotal = required(row, ".cart-bake-total");
    const remove = required(row, ".cart-bake-remove", HTMLButtonElement);
    const stepper = required(row, ".bake-quantity");
    const input = required(stepper, "input", HTMLInputElement);
    const decrease = required(
      stepper,
      '[data-quantity-step="-1"]',
      HTMLButtonElement,
    );
    const increase = required(
      stepper,
      '[data-quantity-step="1"]',
      HTMLButtonElement,
    );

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
      list.closest("dialog")?.close();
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
    restore(items: OrderItem[]) {
      const quantities = new Map(
        items.map(({ key, quantity }) => [key, quantity]),
      );
      for (const bake of catalog.values()) {
        bake.quantity = quantities.get(bake.key) ?? 0;
        render(bake);
      }
      renderSummary();
    },
    add(key: string) {
      const bake = catalog.get(key);
      if (!bake) return;
      setQuantity(bake, Math.min(maxQuantity, bake.quantity + 1));
      bake.input.focus({ preventScroll: true });
    },
  };
}
