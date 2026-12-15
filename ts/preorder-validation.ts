import type { Contact, Order, Availability, Issue } from "./preorder-model";
import { input, required } from "./dom";

function getBasketIssue(form: HTMLFormElement, order: Order): Issue | null {
  if (!order.items.length) {
    return [
      required(form, "[data-open-bakes]", HTMLButtonElement),
      "Add at least one bake to continue.",
    ];
  }
  return null;
}

export function getPickupIssue(
  form: HTMLFormElement,
  order: Order,
  { times, noDates }: Availability,
): Issue | null {
  if (noDates)
    return [
      required(form, ".preorder-cart-item:not([hidden]) input"),
      "These bakes have no shared pickup day. Remove a bake or order separately.",
    ];
  if (!order.pickup) {
    return [
      required(form, "#pickup-calendar"),
      "Choose an available pickup date for your order.",
    ];
  }
  if (!times.includes(order.pickupTime)) {
    return [
      required(form, "#pickup-time"),
      "Choose an available pickup time for this date.",
    ];
  }
  return null;
}

export function getValidationIssue(
  form: HTMLFormElement,
  order: Order,
  availability: Availability,
): Issue | null {
  const issue =
    getBasketIssue(form, order) ?? getPickupIssue(form, order, availability);
  if (issue) return issue;
  return getContactIssue(form, order);
}

export function readContact(form: HTMLFormElement): Contact {
  const customer = input(form, "customer");
  const contact = input(form, "contact");
  return {
    customer: customer.value.trim(),
    contact: contact.value
      .replace(/[\s().-]/g, "")
      .replace(/^0([1-9]\d{8})$/, "+233$1"),
  };
}

export function getContactIssue(
  form: HTMLFormElement,
  order: Contact,
): Issue | null {
  const fields = {
    customer: input(form, "customer"),
    contact: input(form, "contact"),
  };
  if (!order.customer) return [fields.customer, "Enter your name."];
  if (!order.contact) return [fields.contact, "Enter your phone number."];
  const phonePattern = order.contact.startsWith("+233")
    ? /^\+233[1-9]\d{8}$/
    : /^\+[1-9]\d{7,14}$/;
  if (!phonePattern.test(order.contact)) {
    return [
      fields.contact,
      "Enter a 10-digit Ghanaian number or an international number with a country code.",
    ];
  }
  return null;
}

export function setupPreorderFieldErrors() {
  let invalidField: HTMLElement | null = null;
  let previousDescription: string | null = null;
  const fieldError = document.createElement("p");
  fieldError.id = "preorder-field-error";
  fieldError.className = "field-error";

  function clear() {
    if (!invalidField) return;
    invalidField.removeAttribute("aria-invalid");
    if (previousDescription) {
      invalidField.setAttribute("aria-describedby", previousDescription);
    } else {
      invalidField.removeAttribute("aria-describedby");
    }
    invalidField = null;
    fieldError.remove();
  }

  function show(field: HTMLElement, message: string) {
    clear();
    invalidField = field;
    previousDescription = field.getAttribute("aria-describedby");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute(
      "aria-describedby",
      [fieldError.id, previousDescription].filter(Boolean).join(" "),
    );
    fieldError.textContent = message;
    const group = field.closest(".preorder-field");
    if (!group) throw new Error("Missing field group");
    group.append(fieldError);
    field.focus();
  }

  function clearIfMatching(fieldName: string) {
    if (!invalidField) return;
    if (
      fieldName === invalidField.getAttribute("name") ||
      (fieldName === "pickup" && invalidField.id === "pickup-calendar") ||
      (["pickupTime", "pickup"].includes(fieldName) &&
        invalidField.id === "pickup-time")
    )
      clear();
  }

  return { clear, clearIfMatching, show };
}
