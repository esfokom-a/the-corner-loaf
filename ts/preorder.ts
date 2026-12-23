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
  loadSavedPreorders,
  type SavedOrder,
  savePreorders,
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

  const history = required(document, "#preorder-history");
  const list = required(history, "#preorder-list");
  const create = required(history, "[data-new-order]");
  const template = required(document, "#order-template", HTMLTemplateElement);
  const review = required(document, "#order-review", HTMLDialogElement);
  const confirm = required(review, "[data-confirm]");
  const toast = required(document, "#order-toast");
  let toastTimer: number | undefined;
  function notify(message: string) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toastTimer = window.setTimeout(() => {
      toast.textContent = "";
    }, 4000);
  }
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
  let orders = loadSavedPreorders(basket.catalog);
  let editing: string | null = null;
  let removing: string | null = null;
  function persist(next: SavedOrder[]) {
    if (!savePreorders(next)) return false;
    orders = next;
    updateNavCount();
    return true;
  }

  const badges = document.querySelectorAll<HTMLElement>(".nav-order-count");
  function updateNavCount() {
    const count = orders
      .flatMap((order) => order.items)
      .reduce((total, item) => total + item.quantity, 0);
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
  updateNavCount();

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
    savePreorderDraft(
      originalPickup ? { ...order, ...originalPickup } : order,
      editing,
    );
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

  const unavailableNotice =
    "Some portions are no longer available. Review the remaining items and pickup date.";

  function renderReceipt(root: HTMLElement, order: Order) {
    renderOrderItems(
      required(root, ".preorder-review-items"),
      order.items,
      basket.catalog,
    );
    renderOrderTotals(required(root, ".order-totals"), order.items);
  }

  function orderCard(order: SavedOrder, index: number) {
    const fragment = document.importNode(template.content, true);
    const card = required(fragment, ".preorder-saved");
    for (const field of card.querySelectorAll("input[id]")) {
      const label = required(
        card,
        'label[for="' + field.id + '"]',
        HTMLLabelElement,
      );
      field.id += "-" + index;
      label.htmlFor = field.id;
    }
    required(card, "[data-order-heading]").textContent =
      "Pickup " + (index + 1);
    const notice = required(card, "[data-saved-notice]");
    notice.hidden = !order.missingItems;
    notice.textContent = order.missingItems ? unavailableNotice : "";
    renderOrderPickup(required(card, "[data-saved-pickup]"), order);
    renderReceipt(card, order);
    const count = required(card, "[data-order-count]").textContent;
    const total = required(card, "[data-order-total]").textContent;
    required(card, "[data-order-summary]").textContent =
      count + (count === "1" ? " item" : " items") + " · " + total;
    const toggle = required(card, "[data-expand]");
    const breakdown = required(card, "[data-breakdown]");
    breakdown.id = "pickup-details-" + index;
    toggle.setAttribute("aria-controls", breakdown.id);
    toggle.addEventListener("click", () => {
      breakdown.hidden = !breakdown.hidden;
      toggle.setAttribute("aria-expanded", String(!breakdown.hidden));
      toggle.textContent = breakdown.hidden ? "Details" : "Hide details";
    });
    const editor = setupContactEditor(
      required(card, ".saved-contact", HTMLDetailsElement),
      fieldErrors,
      (contact) => {
        if (
          !persist(
            orders.map((entry) =>
              entry.id === order.id ? { ...entry, ...contact } : entry,
            ),
          )
        )
          return false;
        notify("Contact details updated");
        return true;
      },
    );
    editor.render(order);
    required(card, "[data-saved-edit]").addEventListener("click", () => {
      const current = orders.find((entry) => entry.id === order.id);
      if (!current) return;
      editing = current.id;
      restore(current);
      showForm();
      if (current.missingItems)
        setSaveFeedback(
          "Unavailable portions were left out of this edit. Cancel to keep the original preorder.",
        );
      catalogTrigger.focus();
      saveDraft();
    });
    required(card, "[data-saved-remove]").addEventListener("click", () => {
      removing = order.id;
      required(removal, '[role="alert"]').textContent = "";
      removal.showModal();
    });
    return card;
  }

  function showHistory(focusId?: string) {
    clearPreorderDraft();
    fieldErrors.clear();
    editing = null;
    form.hidden = true;
    history.hidden = false;
    const sorted = [...orders].sort((a, b) =>
      (a.pickup + a.pickupTime).localeCompare(b.pickup + b.pickupTime),
    );
    const cards = sorted.map(orderCard);
    list.replaceChildren(...cards);
    const target = cards[sorted.findIndex((order) => order.id === focusId)];
    if (target) required(target, "[data-saved-edit]").focus();
    else if (focusId) create.focus();
  }

  function showForm() {
    history.hidden = true;
    form.hidden = false;
    cancel.hidden = !orders.length;
    cancel.textContent = editing ? "Cancel changes" : "Cancel";
    saveLabel.textContent = editing ? "Review changes" : "Preorder";
    confirm.textContent = editing ? "Save changes" : "Confirm";
    setSaveFeedback("");
    fieldErrors.clear();
  }
  function startNew() {
    editing = null;
    form.reset();
    basket.restore([]);
    fields.pickup.value = "";
    fields.pickupTime.value = "";
    updatePickup();
    showForm();
    catalogTrigger.focus();
  }
  create.addEventListener("click", startNew);
  function setSaveFeedback(message: string, kind = "") {
    saveFeedback.dataset.kind = kind;
    saveFeedback.textContent = message;
  }

  const draft = loadPreorderDraft(basket.catalog);
  if (orders.length && !draft) {
    showHistory();
  } else {
    if (draft) {
      editing = orders.find((order) => order.id === draft.editing)?.id ?? null;
      restore(draft);
    }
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

  cancel.addEventListener("click", () => showHistory(editing ?? "new"));
  required(removal, "[data-keep]").addEventListener("click", () =>
    removal.close(),
  );
  required(removal, "[data-remove]").addEventListener("click", () => {
    if (!removing) return;
    if (!persist(orders.filter((order) => order.id !== removing))) {
      required(removal, '[role="alert"]').textContent =
        "We couldn’t remove the saved preorder. Try again.";
      return;
    }
    removal.close();
    if (orders.length) showHistory(removing);
    else startNew();
    removing = null;
    notify("Preorder removed");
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
    if (form.hidden) startNew();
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

    renderReceipt(review, order);
    renderOrderPickup(required(review, "[data-review-pickup]"), order);
    required(review, "[data-review-contact]").textContent =
      order.customer + " · " + order.contact;
    review.showModal();
  });
  required(review, "[data-back]").addEventListener("click", () =>
    review.close(),
  );
  confirm.addEventListener("click", () => {
    if (!review.open) return;
    review.close();
    const { order, issue } = checkOrder();
    if (issue) {
      showIssue(issue);
      return;
    }
    const id = editing ?? crypto.randomUUID();
    const entry = { ...order, id };
    const next = editing
      ? orders.map((item) => (item.id === id ? entry : item))
      : [...orders, entry];
    if (!persist(next)) {
      setSaveFeedback(
        "We couldn’t save your preorder on this device. Your details are still here. Try again.",
        "error",
      );
      return;
    }
    notify(editing ? "Preorder updated" : "Preorder sent successfully");
    showHistory(id);
  });
}
