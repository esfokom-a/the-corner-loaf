const DRAFT_KEY = "corner-loaf:preorder-draft";
const LIST_KEY = "corner-loaf:preorder-list";

function readJson(key, fallback) {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode failures.
  }
}

export function savePreorderDraft(form) {
  const fields = form.elements;
  writeJson(DRAFT_KEY, {
    bake: form.querySelector('[name="bake"]:checked')?.value ?? "",
    quantity: fields.quantity.value,
    pickup: fields.pickup.value,
    customer: fields.customer.value,
    contact: fields.contact.value,
  });
}

export function restorePreorderDraft(form, updatePickupOptions) {
  const draft = readJson(DRAFT_KEY, null);
  if (!draft || typeof draft !== "object") return;

  const fields = form.elements;
  if (typeof draft.bake === "string" && draft.bake) {
    for (const radio of form.querySelectorAll('[name="bake"]')) {
      radio.checked = radio.value === draft.bake;
    }
  }
  const dates = updatePickupOptions();
  if (typeof draft.quantity === "string" && draft.quantity) {
    fields.quantity.value = draft.quantity;
  }
  if (typeof draft.pickup === "string" && dates.includes(draft.pickup)) {
    fields.pickup.value = draft.pickup;
    fields.pickup.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (typeof draft.customer === "string")
    fields.customer.value = draft.customer;
  if (typeof draft.contact === "string") fields.contact.value = draft.contact;
}

export function clearPreorderDraft() {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function loadSessionPreorders() {
  const items = readJson(LIST_KEY, []);
  return Array.isArray(items)
    ? items.map((item) =>
        typeof item === "string" ? { summary: item, order: null } : item,
      )
    : [];
}

export function saveSessionPreorder(order, summary) {
  const next = [...loadSessionPreorders(), { order, summary }].slice(-20);
  writeJson(LIST_KEY, next);
}

export function updateSessionPreorder(index, order, summary) {
  const preorders = loadSessionPreorders();
  if (!preorders[index]) return;
  preorders[index] = { order, summary };
  writeJson(LIST_KEY, preorders);
}

export function removeSessionPreorder(index) {
  const preorders = loadSessionPreorders();
  preorders.splice(index, 1);
  writeJson(LIST_KEY, preorders);
}
