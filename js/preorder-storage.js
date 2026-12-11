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
    return true;
  } catch {
    return false;
  }
}

export function savePreorderDraft(form, editingId, step) {
  const fields = form.elements;
  writeJson(DRAFT_KEY, {
    bake: form.querySelector('[name="bake"]:checked')?.value ?? "",
    quantity: fields.quantity.value,
    pickup: fields.pickup.value,
    pickupTime: fields.pickupTime.value,
    customer: fields.customer.value,
    contact: fields.contact.value,
    editingId,
    step,
  });
}

export function restorePreorderDraft(form, updatePickupOptions) {
  const draft = readJson(DRAFT_KEY, null);
  if (!draft || typeof draft !== "object") return;

  const fields = form.elements;
  if (typeof draft.bake === "string") {
    const radios = [...form.querySelectorAll('[name="bake"]')];
    if (!draft.bake || radios.some((radio) => radio.value === draft.bake)) {
      for (const radio of radios) radio.checked = radio.value === draft.bake;
    }
  }
  if (typeof draft.quantity === "string" && draft.quantity) {
    fields.quantity.value = draft.quantity;
  }
  if (typeof draft.pickup === "string") {
    fields.pickup.value = draft.pickup;
  }
  if (typeof draft.pickupTime === "string")
    fields.pickupTime.value = draft.pickupTime;
  updatePickupOptions();
  if (typeof draft.customer === "string")
    fields.customer.value = draft.customer;
  if (typeof draft.contact === "string") fields.contact.value = draft.contact;
  return {
    editingId: typeof draft.editingId === "string" ? draft.editingId : null,
    step: draft.step,
  };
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
  if (!Array.isArray(items)) return [];
  let migrated = false;
  const preorders = items.flatMap((item) => {
    if (typeof item === "string") {
      migrated = true;
      return [{ id: crypto.randomUUID(), summary: item, order: null }];
    }
    if (typeof item?.summary !== "string") {
      migrated = true;
      return [];
    }
    const hasId = typeof item.id === "string" && item.id !== "";
    const hasOrder = [
      "bake",
      "quantity",
      "pickup",
      "customer",
      "contact",
    ].every((field) => typeof item.order?.[field] === "string");
    if (hasId && (hasOrder || item.order === null)) return [item];

    migrated = true;
    return [
      {
        id: hasId ? item.id : crypto.randomUUID(),
        summary: item.summary,
        // Keep the summary removable when incomplete details prevent editing.
        order: hasOrder ? item.order : null,
      },
    ];
  });
  if (migrated) writeJson(LIST_KEY, preorders);
  return preorders;
}

export function saveSessionPreorder(order, summary) {
  const next = [
    ...loadSessionPreorders(),
    { id: crypto.randomUUID(), order, summary },
  ].slice(-20);
  return writeJson(LIST_KEY, next);
}

export function updateSessionPreorder(id, order, summary) {
  const preorders = loadSessionPreorders();
  const index = preorders.findIndex((item) => item.id === id);
  if (index < 0) return false;
  preorders[index] = { ...preorders[index], order, summary };
  return writeJson(LIST_KEY, preorders);
}

export function removeSessionPreorder(id) {
  const preorders = loadSessionPreorders();
  const index = preorders.findIndex((item) => item.id === id);
  if (index < 0) return false;
  preorders.splice(index, 1);
  return writeJson(LIST_KEY, preorders);
}
