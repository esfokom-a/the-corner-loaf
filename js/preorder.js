import { formatPickupDate, formatPickupTime } from "./pickup-dates.js";
import { setupPreorderOptions } from "./preorder-options.js";
import { setupPreorderHistory } from "./preorder-history.js";
import {
  getValidationIssue,
  setupPreorderFieldErrors,
} from "./preorder-validation.js";
import {
  clearPreorderDraft,
  loadSessionPreorders,
  restorePreorderDraft,
  savePreorderDraft,
  saveSessionPreorder,
  updateSessionPreorder,
} from "./preorder-storage.js";

function submitDemoOrder() {
  // Mimic a pending request without transmitting customer information.
  return new Promise((resolve) => setTimeout(resolve, 350));
}

export function setupPreorder(form, submitOrder = submitDemoOrder) {
  const fields = form.elements;
  const updatePickupOptions = setupPreorderOptions(form);
  const group = form.querySelector("fieldset");
  const submitButton = form.querySelector('[type="submit"]');
  const submitLabel = submitButton.querySelector("span");
  const preorderActions = document.createElement("div");
  preorderActions.className = "preorder-actions";
  submitButton.before(preorderActions);
  preorderActions.append(submitButton);
  const cancelEditButton = document.createElement("button");
  cancelEditButton.type = "button";
  cancelEditButton.className = "preorder-cancel-edit";
  cancelEditButton.setAttribute("aria-label", "Cancel editing preorder");
  cancelEditButton.title = "Cancel editing preorder";
  cancelEditButton.textContent = "×";
  cancelEditButton.hidden = true;
  preorderActions.append(cancelEditButton);
  const feedback = form.querySelector("#preorder-feedback");
  const history = document.querySelector(".preorder-history");
  const requestList = history.querySelector("ul");
  let pending = false;
  let editingId = null;
  const fieldErrors = setupPreorderFieldErrors();

  function showFeedback(message, kind, detail = "") {
    feedback.dataset.kind = kind;
    if (!detail) {
      feedback.textContent = message;
      return;
    }
    const title = document.createElement("strong");
    title.textContent = message;
    const description = document.createElement("p");
    description.textContent = detail;
    feedback.replaceChildren(title, description);
  }

  function resetPreorderForm() {
    editingId = null;
    form.reset();
    updatePickupOptions();
    clearPreorderDraft();
    fieldErrors.clear();
    submitLabel.textContent = "Request preorder";
    cancelEditButton.hidden = true;
  }

  const renderHistory = setupPreorderHistory({
    history,
    requestList,
    isPending: () => pending,
    onEdit(saved) {
      editingId = saved.id;
      fieldErrors.clear();
      for (const radio of form.querySelectorAll('[name="bake"]')) {
        radio.checked = radio.value === saved.order.bake;
      }
      fields.quantity.value = saved.order.quantity;
      fields.pickup.value = saved.order.pickup;
      fields.pickupTime.value = saved.order.pickupTime ?? "";
      updatePickupOptions();
      fields.customer.value = saved.order.customer;
      fields.contact.value = saved.order.contact;
      savePreorderDraft(form, editingId);
      submitLabel.textContent = "Save changes";
      cancelEditButton.hidden = false;
      showFeedback(
        "Editing saved preorder",
        "pending",
        fields.pickup.value && !fields.pickupTime.value
          ? "Choose an available pickup time before saving changes."
          : saved.summary,
      );
    },
    onRemove(removed, id) {
      if (!removed) {
        showFeedback(
          "We couldn’t remove this preorder. Please try again.",
          "error",
        );
        return;
      }
      if (editingId === id) resetPreorderForm();
      renderHistory();
      if (editingId !== null) savePreorderDraft(form, editingId);
      showFeedback("Preorder selection removed.", "success");
    },
  });

  renderHistory();
  form.hidden = false;
  editingId = restorePreorderDraft(form, updatePickupOptions);
  if (
    editingId &&
    loadSessionPreorders().some((item) => item.id === editingId)
  ) {
    submitLabel.textContent = "Save changes";
    cancelEditButton.hidden = false;
    showFeedback(
      "Editing saved preorder. Save changes when you are ready.",
      "pending",
    );
  } else {
    editingId = null;
  }

  cancelEditButton.addEventListener("click", () => {
    resetPreorderForm();
    showFeedback("", "");
  });

  for (const button of form.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const start = Math.trunc(fields.quantity.valueAsNumber) || 1;
      const minimum = Number(fields.quantity.min);
      const maximum = Number(fields.quantity.max);
      fields.quantity.value = Math.min(
        maximum,
        Math.max(minimum, start + Number(button.dataset.step)),
      );
      fields.quantity.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }

  form.addEventListener("input", ({ target }) => {
    fieldErrors.clearIfMatching(target.name);
    savePreorderDraft(form, editingId);
  });

  form.addEventListener("change", () => savePreorderDraft(form, editingId));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (pending) return;

    const order = Object.fromEntries(
      Array.from(new FormData(form), ([field, value]) => [field, value.trim()]),
    );
    order.contact = order.contact
      .replace(/[\s().-]/g, "")
      .replace(/^0([1-9]\d{8})$/, "+233$1");
    const availability = updatePickupOptions();
    const issue = getValidationIssue(form, order, availability);
    fieldErrors.clear();
    if (issue) {
      const [field, message] = issue;
      fieldErrors.show(field, message);
      showFeedback("", "");
      return;
    }

    pending = true;
    group.disabled = true;
    submitButton.disabled = true;
    cancelEditButton.disabled = true;
    showFeedback("Preparing your preorder…", "pending");

    try {
      await submitOrder(order);
      const summary = `${order.quantity} × ${order.bake} · ${formatPickupDate(order.pickup)} at ${formatPickupTime(order.pickupTime)} (Accra time)`;
      const saved =
        editingId === null
          ? saveSessionPreorder(order, summary)
          : updateSessionPreorder(editingId, order, summary);
      if (!saved) {
        showFeedback(
          "We couldn’t save your preorder on this device. Your details are still here. Try again.",
          "error",
        );
        return;
      }
      editingId = null;
      renderHistory();
      clearPreorderDraft();
      form.reset();
      updatePickupOptions();
      showFeedback("Preorder selection saved for this tab", "success", summary);
      submitLabel.textContent = "Request preorder";
      cancelEditButton.hidden = true;
    } catch {
      showFeedback(
        "We couldn’t prepare your preorder. Your details are still here. Try again.",
        "error",
      );
    } finally {
      pending = false;
      group.disabled = false;
      submitButton.disabled = false;
      cancelEditButton.disabled = false;
    }
  });

  form.noValidate = true;
}
