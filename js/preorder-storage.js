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
  if (!order || typeof order !== "object") return null;
  const entries = Array.isArray(order.items)
    ? order.items
    : [{ bake: order.bake, quantity: Number(order.quantity) }];
  const items = new Map();
  for (const entry of entries) {
    if (
      catalog.has(entry?.bake) &&
      Number.isInteger(entry.quantity) &&
      entry.quantity >= 1 &&
      entry.quantity <= 99
    ) {
      const unitPrice =
        Number.isSafeInteger(entry.unitPrice) && entry.unitPrice >= 0
          ? entry.unitPrice
          : catalog.get(entry.bake).unitPrice;
      items.set(entry.bake, {
        bake: entry.bake,
        quantity: entry.quantity,
        unitPrice,
      });
    }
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
  const canReview = (order) =>
    order?.items.length &&
    order.customer &&
    order.contact &&
    /^\d{4}-\d{2}-\d{2}$/.test(order.pickup) &&
    Number.isFinite(Date.parse(order.pickup)) &&
    (!order.pickupTime || /^([01]\d|2[0-3]):[0-5]\d$/.test(order.pickupTime));
  if (canReview(current)) {
    if (persisted === null) savePreorder(current);
    return current;
  }

  const legacy = readJson(legacyListKey);
  if (!Array.isArray(legacy)) return null;
  const migrated =
    legacy
      .map((record) => normalizeOrder(record?.order, catalog))
      .findLast(canReview) ?? null;
  if (migrated) savePreorder(migrated);
  return migrated;
}

export function savePreorder(order) {
  return writeJson(orderKey, order, "localStorage");
}

export function removePreorder() {
  return writeJson(orderKey, false, "localStorage");
}
