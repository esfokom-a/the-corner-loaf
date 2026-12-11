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
  const group = form.querySelector("fieldset");
  const steps = [...form.querySelectorAll("[data-preorder-step]")];
  const progress = [...form.querySelectorAll(".preorder-progress li")];
  const heading = document.querySelector("#preorder-heading");
  const submitButton = form.querySelector('[type="submit"]');
  const submitLabel = submitButton.querySelector("span");
  const backButton = form.querySelector(".preorder-back");
  const cancelEditButton = form.querySelector(".preorder-cancel-edit");
  const feedback = form.querySelector("#preorder-feedback");
  const history = document.querySelector("#saved-preorders");
  const historyTrigger = document.querySelector("#preorder-history-trigger");
  const fieldErrors = setupPreorderFieldErrors();
  const continueLabels = ["Continue to pickup", "Continue to contact"];
  let pending = false;
  let editingId = null;
  let activeStep = 0;

  const updatePickupOptions = setupPreorderOptions(form, () => {
    fieldErrors.clear();
    showStep(0);
    saveDraft();
  });

  function showStep(index, focus = false) {
    activeStep = index;
    for (const [position, step] of steps.entries()) {
      step.hidden = position !== index;
      if (position === index)
        progress[position].setAttribute("aria-current", "step");
      else progress[position].removeAttribute("aria-current");
    }
    backButton.hidden = index === 0;
    cancelEditButton.hidden = editingId === null;
    heading.textContent = editingId === null ? "Preorder" : "Edit preorder";
    submitLabel.textContent =
      continueLabels[index] ??
      (editingId === null ? "Request preorder" : "Save changes");
    if (focus) steps[index].focus();
  }

  function saveDraft() {
    savePreorderDraft(form, editingId, steps[activeStep].dataset.preorderStep);
  }

  function showFeedback(message, kind) {
    feedback.dataset.kind = kind;
    feedback.textContent = message;
  }

  function checkOrder() {
    const availability = updatePickupOptions();
    const order = Object.fromEntries(
      Array.from(new FormData(form), ([field, value]) => [field, value.trim()]),
    );
    order.contact = order.contact
      .replace(/[\s().-]/g, "")
      .replace(/^0([1-9]\d{8})$/, "+233$1");
    const issue = getValidationIssue(form, order, availability);
    return { order, issue };
  }

  function stepForIssue(issue) {
    return issue
      ? steps.indexOf(issue[0].closest("[data-preorder-step]"))
      : steps.length - 1;
  }

  function resetPreorderForm(focus = false) {
    editingId = null;
    form.reset();
    updatePickupOptions();
    clearPreorderDraft();
    fieldErrors.clear();
    showStep(0, focus);
  }

  const renderHistory = setupPreorderHistory({
    history,
    trigger: historyTrigger,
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
      fields.customer.value = saved.order.customer;
      fields.contact.value = saved.order.contact;
      const { issue } = checkOrder();
      showStep(Math.min(1, stepForIssue(issue)), true);
      saveDraft();
      showFeedback("", "");
    },
    onRemove(id) {
      if (editingId !== id) return;
      resetPreorderForm();
      showFeedback("", "");
    },
  });

  renderHistory();
  form.hidden = false;
  historyTrigger.hidden = false;
  const draft = restorePreorderDraft(form, updatePickupOptions);
  if (
    draft?.editingId &&
    loadSessionPreorders().some((item) => item.id === draft.editingId)
  ) {
    editingId = draft.editingId;
  }
  const savedStep = steps.findIndex(
    (step) => step.dataset.preorderStep === draft?.step,
  );
  const startingStep = savedStep < 0 ? Number(editingId !== null) : savedStep;
  const { issue } = checkOrder();
  showStep(Math.min(startingStep, stepForIssue(issue)));

  backButton.addEventListener("click", () => {
    fieldErrors.clear();
    showStep(activeStep - 1, true);
    saveDraft();
  });

  cancelEditButton.addEventListener("click", () => {
    resetPreorderForm(true);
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
    saveDraft();
  });

  form.addEventListener("change", saveDraft);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (pending) return;

    const { order, issue } = checkOrder();
    fieldErrors.clear();
    if (issue && stepForIssue(issue) <= activeStep) {
      const [field, message] = issue;
      showStep(stepForIssue(issue));
      fieldErrors.show(field, message);
      saveDraft();
      showFeedback("", "");
      return;
    }
    if (activeStep < steps.length - 1) {
      showStep(activeStep + 1, true);
      saveDraft();
      return;
    }

    pending = true;
    for (const control of [
      group,
      submitButton,
      backButton,
      cancelEditButton,
      historyTrigger,
    ]) {
      control.disabled = true;
    }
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
      renderHistory();
      resetPreorderForm(true);
      showFeedback("Preorder saved for this tab.", "success");
    } catch {
      showFeedback(
        "We couldn’t prepare your preorder. Your details are still here. Try again.",
        "error",
      );
    } finally {
      pending = false;
      for (const control of [
        group,
        submitButton,
        backButton,
        cancelEditButton,
        historyTrigger,
      ]) {
        control.disabled = false;
      }
    }
  });

  form.noValidate = true;
}
