import { isCalendarDate } from "./calendar-date";
import type { Order, OrderItem } from "./preorder-model";

type Catalog = ReadonlyMap<
  string,
  { name: string; key: string; maxQuantity: number; unitPrice: number }
>;
type StorageName = "localStorage" | "sessionStorage";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const draftKey = "corner-loaf:preorder-draft";
const orderKey = "corner-loaf:preorder";
const legacyListKey = "corner-loaf:preorder-list";

function readJson(
  key: string,
  storage: StorageName = "sessionStorage",
): unknown {
  try {
    const raw = window[storage].getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(
  key: string,
  value: unknown,
  storage: StorageName = "sessionStorage",
) {
  try {
    window[storage].setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalizeOrder(
  order: unknown,
  catalog: Catalog,
  saved = false,
): Order | null {
  if (!isRecord(order)) return null;
  // Legacy single-bake orders stored the quantity as text.
  const legacyQuantity =
    typeof order.quantity === "string"
      ? Number(order.quantity)
      : order.quantity;
  const entries: unknown[] = Array.isArray(order.items)
    ? order.items
    : [{ bake: order.bake, quantity: legacyQuantity }];
  const items = new Map<string, OrderItem>();
  for (const entry of entries) {
    if (!isRecord(entry) || typeof entry.quantity !== "number") continue;
    // Older orders identified a single portion by its display name.
    const bake =
      entry.key === undefined
        ? [...catalog.values()].find((option) => option.name === entry.bake)
        : typeof entry.key === "string"
          ? catalog.get(entry.key)
          : undefined;
    const quantity = entry.quantity;
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > (bake?.maxQuantity ?? 99)
    )
      continue;

    // A saved receipt can outlive its catalogue entry. Drafts use current offers.
    const price = entry.unitPrice;
    const key =
      entry.key ??
      bake?.key ??
      (typeof entry.bake === "string" ? "legacy:" + entry.bake : undefined);
    if (
      saved &&
      typeof key === "string" &&
      key.trim() &&
      typeof entry.bake === "string" &&
      entry.bake.trim() &&
      typeof price === "number" &&
      price > 0 &&
      Number.isSafeInteger(price) &&
      Number.isSafeInteger(price * quantity)
    ) {
      items.set(key, {
        key,
        bake: entry.bake,
        quantity,
        unitPrice: price,
        ...(!bake && { unavailable: true }),
      });
    } else if (bake) {
      items.set(bake.key, {
        key: bake.key,
        bake: bake.name,
        quantity,
        unitPrice: bake.unitPrice,
      });
    }
  }
  const text = (key: string) =>
    typeof order[key] === "string" ? order[key] : "";
  return {
    items: [...items.values()],
    missingItems:
      items.size < entries.length ||
      [...items.values()].some((item) => item.unavailable),
    pickup: text("pickup"),
    pickupTime: text("pickupTime"),
    customer: text("customer"),
    contact: text("contact"),
  };
}

export function loadPreorderDraft(catalog: Catalog) {
  const raw = readJson(draftKey);
  const order = normalizeOrder(raw, catalog);
  return order && isRecord(raw)
    ? {
        ...order,
        editing: typeof raw.editing === "string" ? raw.editing : null,
      }
    : null;
}

export function savePreorderDraft(order: Order, editing: string | null) {
  writeJson(draftKey, { ...order, editing });
}

export function clearPreorderDraft() {
  try {
    window.sessionStorage.removeItem(draftKey);
  } catch {
    // Session storage may be unavailable.
  }
}

export type SavedOrder = Order & { id: string };
export function loadSavedPreorders(catalog: Catalog): SavedOrder[] {
  const persisted = readJson(orderKey, "localStorage");
  const stored = persisted ?? readJson(orderKey);
  if (stored === false) return [];
  const isSavedOrder = (order: Order | null): order is Order =>
    Boolean(
      order?.items.length &&
      order.customer &&
      order.contact &&
      isCalendarDate(order.pickup) &&
      (!order.pickupTime ||
        /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(order.pickupTime)),
    );

  const legacy = readJson(legacyListKey);
  const records: unknown[] = Array.isArray(stored) ? stored : [stored];
  function usable(values: unknown[]) {
    return values.flatMap((value, index) => {
      const order = normalizeOrder(value, catalog, true);
      if (!isSavedOrder(order)) return [];
      const id =
        isRecord(value) && typeof value.id === "string" && value.id
          ? value.id
          : "legacy-" + index;
      return [{ ...order, id }];
    });
  }
  let orders = usable(records);
  if (!Array.isArray(stored) && !orders.length && Array.isArray(legacy)) {
    orders = usable(
      legacy
        .map((record: unknown) => (isRecord(record) ? record.order : null))
        .reverse(),
    );
  }
  if (orders.length && persisted === null) savePreorders(orders);
  return orders;
}
export function savePreorders(orders: SavedOrder[]) {
  return writeJson(orderKey, orders, "localStorage");
}
