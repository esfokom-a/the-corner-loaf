const draftKey = "corner-loaf:preorder-draft";
const orderKey = "corner-loaf:preorder";
const legacyListKey = "corner-loaf:preorder-list";

function readJson(key, storage = "sessionStorage") {
  try {
    const raw = window[storage].getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeJson(key, value, storage = "sessionStorage") {
  try {
    window[storage].setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function normalizeOrder(order, catalog) {
  if (!order || typeof order !== "object" || Array.isArray(order)) return null;
  // Legacy single-bake orders stored the quantity as text.
  const legacyQuantity =
    typeof order.quantity === "string"
      ? Number(order.quantity)
      : order.quantity;
  const entries = Array.isArray(order.items)
    ? order.items
    : [{ bake: order.bake, quantity: legacyQuantity }];
  const items = new Map();
  for (const entry of entries) {
    const bake = catalog.get(entry?.bake);
    if (
      !bake ||
      !Number.isInteger(entry.quantity) ||
      entry.quantity < 1 ||
      entry.quantity > bake.maxQuantity
    ) {
      continue;
    }
    const { quantity, unitPrice } = entry;
    items.set(entry.bake, {
      bake: entry.bake,
      quantity,
      unitPrice:
        Number.isSafeInteger(unitPrice) &&
        unitPrice >= 0 &&
        Number.isSafeInteger(unitPrice * quantity)
          ? unitPrice
          : bake.unitPrice,
    });
  }
  const text = (key) => (typeof order[key] === "string" ? order[key] : "");
  return {
    items: [...items.values()],
    pickup: text("pickup"),
    pickupTime: text("pickupTime"),
    customer: text("customer"),
    contact: text("contact"),
  };
}

export function loadPreorderDraft(catalog) {
  return normalizeOrder(readJson(draftKey), catalog);
}

export function savePreorderDraft(order) {
  writeJson(draftKey, order);
}

export function clearPreorderDraft() {
  try {
    window.sessionStorage.removeItem(draftKey);
  } catch {
    // Session storage may be unavailable.
  }
}

export function loadSavedPreorder(catalog) {
  const persisted = readJson(orderKey, "localStorage");
  const stored = persisted ?? readJson(orderKey);
  // A cleared order also suppresses the legacy order from this tab.
  if (stored === false) return null;
  const current = normalizeOrder(stored, catalog);
  const isSavedOrder = (order) =>
    order?.items.length &&
    order.customer &&
    order.contact &&
    /^\d{4}-\d{2}-\d{2}$/.test(order.pickup) &&
    Number.isFinite(Date.parse(order.pickup)) &&
    new Date(order.pickup).toISOString().startsWith(order.pickup) &&
    (!order.pickupTime || /^([01]\d|2[0-3]):[0-5]\d$/.test(order.pickupTime));
  if (isSavedOrder(current)) {
    if (persisted === null) savePreorder(current);
    return current;
  }

  const legacy = readJson(legacyListKey);
  if (!Array.isArray(legacy)) return null;
  const migrated =
    legacy
      .map((record) => normalizeOrder(record?.order, catalog))
      .findLast(isSavedOrder) ?? null;
  if (migrated) savePreorder(migrated);
  return migrated;
}

export function savePreorder(order) {
  return writeJson(orderKey, order, "localStorage");
}

export function removePreorder() {
  return writeJson(orderKey, false, "localStorage");
}
