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
  value: Order | false,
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
    if (
      saved &&
      Number.isInteger(entry.quantity) &&
      entry.quantity > 0 &&
      entry.quantity <= 99 &&
      Number.isSafeInteger(entry.unitPrice) &&
      Number(entry.unitPrice) > 0 &&
      typeof entry.bake === "string"
    ) {
      const savedKey =
        typeof entry.key === "string" ? entry.key : `legacy:${entry.bake}`;
      const exists =
        typeof entry.key === "string"
          ? catalog.has(entry.key)
          : [...catalog.values()].some((option) => option.name === entry.bake);
      if (!exists) {
        items.set(savedKey, {
          key: savedKey,
          bake: entry.bake,
          quantity: entry.quantity,
          unitPrice: Number(entry.unitPrice),
          unavailable: true,
        });
        continue;
      }
    }
    // Older orders identified a single portion by its display name.
    const bake =
      entry.key === undefined
        ? [...catalog.values()].find((option) => option.name === entry.bake)
        : typeof entry.key === "string"
          ? catalog.get(entry.key)
          : undefined;
    if (
      !bake ||
      !Number.isInteger(entry.quantity) ||
      entry.quantity < 1 ||
      entry.quantity > bake.maxQuantity
    ) {
      continue;
    }
    items.set(bake.key, {
      key: bake.key,
      bake: bake.name,
      quantity: entry.quantity,
      // A saved receipt keeps its original price. Drafts and edits use today's offer.
      unitPrice:
        saved &&
        typeof entry.unitPrice === "number" &&
        Number.isSafeInteger(entry.unitPrice) &&
        entry.unitPrice > 0 &&
        Number.isSafeInteger(entry.unitPrice * entry.quantity)
          ? entry.unitPrice
          : bake.unitPrice,
    });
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
  return normalizeOrder(readJson(draftKey), catalog);
}

export function savePreorderDraft(order: Order) {
  writeJson(draftKey, order);
}

export function clearPreorderDraft() {
  try {
    window.sessionStorage.removeItem(draftKey);
  } catch {
    // Session storage may be unavailable.
  }
}

export function loadSavedPreorder(catalog: Catalog) {
  const persisted = readJson(orderKey, "localStorage");
  const stored = persisted ?? readJson(orderKey);
  // A cleared order also suppresses the legacy order from this tab.
  if (stored === false) return null;
  const current = normalizeOrder(stored, catalog, true);
  const isSavedOrder = (order: Order | null): order is Order =>
    Boolean(
      order?.items.length &&
      order.customer &&
      order.contact &&
      /^\d{4}-\d{2}-\d{2}$/.test(order.pickup) &&
      Number.isFinite(Date.parse(order.pickup)) &&
      new Date(order.pickup).toISOString().startsWith(order.pickup) &&
      (!order.pickupTime || /^([01]\d|2[0-3]):[0-5]\d$/.test(order.pickupTime)),
    );
  if (isSavedOrder(current)) {
    if (persisted === null) savePreorder(current);
    return current;
  }

  const legacy = readJson(legacyListKey);
  if (!Array.isArray(legacy)) return null;
  const migrated =
    legacy
      .map((record: unknown) =>
        isRecord(record) ? normalizeOrder(record.order, catalog, true) : null,
      )
      .reverse()
      .find(isSavedOrder) ?? null;
  if (migrated) savePreorder(migrated);
  return migrated;
}

export function savePreorder(order: Order) {
  return writeJson(orderKey, order, "localStorage");
}

export function removePreorder() {
  return writeJson(orderKey, false, "localStorage");
}
