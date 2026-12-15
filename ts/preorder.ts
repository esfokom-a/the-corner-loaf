import type { Order, Issue } from "./preorder-model";
import type { Hours } from "./bakery-schedule";
import { input, required } from "./dom";
import { setupContactEditor } from "./preorder-contact";
import { formatCompactDate, formatPickupTime } from "./pickup-dates";
import {
  renderOrderItems,
  renderOrderTotals,
  setupPreorderBasket,
} from "./preorder-basket";
import { setupPreorderOptions } from "./preorder-options";
import {
  readContact,
  getPickupIssue,
  getValidationIssue,
  setupPreorderFieldErrors,
} from "./preorder-validation";
import {
  clearPreorderDraft,
  loadPreorderDraft,
  loadSavedPreorder,
  removePreorder,
  savePreorder,
  savePreorderDraft,
} from "./preorder-storage";

function renderOrderPickup(container: HTMLElement, order: Order) {
  const date = document.createElement("span");
  date.textContent = formatCompactDate(order.pickup);
  if (!order.pickupTime) {
    container.replaceChildren(date, " Select a time when editing.");
    return;
  }
  const time = document.createElement("strong");
  time.textContent = formatPickupTime(order.pickupTime);
  const zone = document.createElement("small");
  zone.textContent = "Accra time";
  container.replaceChildren(date, " ", time, " ", zone);
}

export function setupPreorder(form: HTMLFormElement, hours: Hours) {
  const fields = {
    pickup: input(form, "pickup"),
    pickupTime: input(form, "pickupTime"),
    customer: input(form, "customer"),
    contact: input(form, "contact"),
  };
  const catalogTrigger = required(form, "[data-open-bakes]", HTMLButtonElement);
  const catalogDialog = required(
    form,
    "#preorder-bake-dialog",
    HTMLDialogElement,
  );
  const pickupTrigger = required(form, "[data-open-pickup]", HTMLButtonElement);
  const pickupDialog = required(
    form,
    "#preorder-pickup-dialog",
    HTMLDialogElement,
  );
  const cancel = required(form, ".preorder-cancel-edit");
  const savedCard = required(document, ".preorder-saved");
  const edit = required(savedCard, "[data-saved-edit]");
  const remove = required(savedCard, "[data-saved-remove]");
  const removal = required(document, "#preorder-remove", HTMLDialogElement);
  const saveLabel = required(form, "[data-save-label]");
  const saveFeedback = required(form, "[data-save-feedback]");
  const fieldErrors = setupPreorderFieldErrors();
  let originalPickup: Pick<Order, "pickup" | "pickupTime"> | null = null;

  const basket = setupPreorderBasket(form, hours, () => {
    fieldErrors.clear();
    updatePickup();
    saveDraft();
  });
  const updatePickup = setupPreorderOptions(form, hours, basket);
  let saved = loadSavedPreorder(basket.catalog);

  const badges = document.querySelectorAll<HTMLElement>(".nav-order-count");
  function updateNavCount(order: Order | null) {
    const count =
      order?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;
    for (const badge of badges) {
      badge.hidden = !count;
      badge.textContent = String(count);
      badge.parentElement?.setAttribute(
        "aria-label",
        count
          ? `Preorder, ${count} saved ${count === 1 ? "item" : "items"}`
          : "Preorder",
      );
    }
  }
  updateNavCount(saved);

  function readOrder(): Order {
    return {
      items: basket.getItems(),
      pickup: fields.pickup.value,
      pickupTime: fields.pickupTime.value,
      customer: fields.customer.value,
      contact: fields.contact.value,
    };
  }

  function saveDraft() {
    const order = readOrder();
    savePreorderDraft(originalPickup ? { ...order, ...originalPickup } : order);
  }

  function restore(order: Order) {
    basket.restore(order.items);
    for (const name of ["pickup", "customer", "contact"] as const) {
      fields[name].value = order[name];
    }
    updatePickup(order.pickupTime);
  }

  function checkOrder() {
    const availability = updatePickup();
    const order = { ...readOrder(), ...readContact(form) };
    const issue = getValidationIssue(form, order, availability);
    return { order, issue };
  }

  function openPickup() {
    originalPickup = {
      pickup: fields.pickup.value,
      pickupTime: fields.pickupTime.value,
    };
    pickupDialog.showModal();
  }

  function closePickup(useSelection: boolean) {
    let preferredTime;
    if (!useSelection && originalPickup) {
      fields.pickup.value = originalPickup.pickup;
      preferredTime = originalPickup.pickupTime;
    }
    originalPickup = null;
    fieldErrors.clear();
    updatePickup(preferredTime);
    saveDraft();
    pickupDialog.close();
    pickupTrigger.focus();
  }

  function showIssue(issue: Issue) {
    if (pickupDialog.contains(issue[0]) && !pickupDialog.open) openPickup();
    fieldErrors.show(...issue);
    saveDraft();
  }

  const contactEditor = setupContactEditor(
    required(savedCard, ".saved-contact", HTMLDetailsElement),
    fieldErrors,
    (contact) => {
      if (!saved) return false;
      const updated = { ...saved, ...contact };
      if (!savePreorder(updated)) return false;
      saved = updated;
      return true;
    },
  );

  const unavailableNotice =
    "Some portions are no longer available. Review the remaining items and pickup date.";

  function showSavedState() {
    if (!saved) return;
    form.hidden = true;
    const notice = required(savedCard, "[data-saved-notice]");
    notice.hidden = !saved.missingItems;
    notice.textContent = saved.missingItems ? unavailableNotice : "";
    renderOrderPickup(required(savedCard, "[data-saved-pickup]"), saved);
    renderOrderItems(
      required(savedCard, ".preorder-review-items"),
      saved.items,
      basket.catalog,
    );
    renderOrderTotals(required(savedCard, ".order-totals"), saved.items);
    contactEditor.render(saved);
    savedCard.hidden = false;
    clearPreorderDraft();
  }

  function showForm() {
    savedCard.hidden = true;
    form.hidden = false;
    cancel.hidden = !saved;
    saveLabel.textContent = saved ? "Save changes" : "Save preorder";
    setSaveFeedback("");
    fieldErrors.clear();
  }

  function startEditing() {
    if (!saved) return;
    contactEditor.close();
    restore(saved);
    showForm();
    if (saved.items.some(({ key }) => !basket.catalog.has(key))) {
      setSaveFeedback(
        "Unavailable portions were left out of this edit. Cancel to keep the original preorder.",
      );
    }
    catalogTrigger.focus();
    saveDraft();
  }

  function setSaveFeedback(message: string, kind = "") {
    saveFeedback.dataset.kind = kind;
    saveFeedback.textContent = message;
  }

  const draft = loadPreorderDraft(basket.catalog);
  if (saved && !draft) {
    showSavedState();
  } else {
    if (draft) restore(draft);
    showForm();
    if (draft?.missingItems) setSaveFeedback(unavailableNotice);
  }
  form.noValidate = true;

  catalogTrigger.addEventListener("click", () => catalogDialog.showModal());
  required(catalogDialog, "[data-close-bakes]").addEventListener("click", () =>
    catalogDialog.close(),
  );

  pickupTrigger.addEventListener("click", () => {
    updatePickup();
    openPickup();
  });
  required(pickupDialog, "[data-close-pickup]").addEventListener("click", () =>
    closePickup(false),
  );
  pickupDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closePickup(false);
  });
  required(pickupDialog, "[data-apply-pickup]").addEventListener(
    "click",
    () => {
      const availability = updatePickup();
      const issue = getPickupIssue(form, readOrder(), availability);
      if (issue) showIssue(issue);
      else closePickup(true);
    },
  );
  cancel.addEventListener("click", () => {
    showSavedState();
    edit.focus();
  });
  edit.addEventListener("click", startEditing);
  const removalError = required(removal, '[role="alert"]');
  remove.addEventListener("click", () => {
    removalError.textContent = "";
    removal.showModal();
  });
  required(removal, "[data-keep]").addEventListener("click", () =>
    removal.close(),
  );
  required(removal, "[data-remove]").addEventListener("click", () => {
    if (!removePreorder()) {
      removalError.textContent =
        "We couldn’t remove the saved preorder. Try again.";
      return;
    }
    contactEditor.close();
    saved = null;
    updateNavCount(saved);
    removal.close();
    form.reset();
    basket.restore([]);
    updatePickup();
    showForm();
    catalogTrigger.focus();
  });
  required(document, "#bakes").addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>(".card-preorder");
    if (
      !link?.dataset.offer ||
      event.button ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    if (form.hidden && saved) startEditing();
    basket.add(link.dataset.offer);
  });

  form.addEventListener("input", ({ target }) => {
    if (!(target instanceof HTMLInputElement) || !target.name) return;
    fieldErrors.clearIfMatching(target.name);
    saveDraft();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (catalogDialog.open || pickupDialog.open) return;
    fieldErrors.clear();
    setSaveFeedback("");
    const { order, issue } = checkOrder();
    if (issue) {
      showIssue(issue);
      return;
    }

    if (!savePreorder(order)) {
      setSaveFeedback(
        "We couldn’t save your preorder on this device. Your details are still here. Try again.",
        "error",
      );
      return;
    }
    saved = order;
    updateNavCount(saved);
    showSavedState();
    edit.focus();
  });
}
