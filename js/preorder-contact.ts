import type { Contact } from "./preorder-model";
import type { setupPreorderFieldErrors } from "./preorder-validation";
import { input, required } from "./dom";
import { getContactIssue, readContact } from "./preorder-validation.js";
export function setupContactEditor(
  details: HTMLDetailsElement,
  fieldErrors: ReturnType<typeof setupPreorderFieldErrors>,
  updateContact: (contact: Contact) => boolean,
) {
  const contactRow = required(details, ".saved-contact-row");
  const contactEdit = required(contactRow, "[data-edit-contact]");
  const editor = required(details, "form", HTMLFormElement);
  const storageError = required(editor, '[role="alert"]');

  function renderContact(saved: Contact) {
    input(editor, "customer").defaultValue = saved.customer;
    input(editor, "contact").defaultValue = saved.contact;
    required(contactRow, "[data-saved-customer]").textContent = saved.customer;
    required(contactRow, "[data-saved-contact]").textContent = saved.contact;
  }
  function closeEditor() {
    if (editor.hidden) return;
    fieldErrors.clear();
    storageError.hidden = true;
    editor.hidden = true;
    contactRow.hidden = false;
    editor.reset();
    if (details.open) contactEdit.focus();
  }
  details.addEventListener("toggle", () => {
    if (!details.open) closeEditor();
  });
  contactEdit.addEventListener("click", () => {
    contactRow.hidden = true;
    editor.hidden = false;
    input(editor, "customer").focus();
  });
  required(editor, ".preorder-cancel-edit").addEventListener(
    "click",
    closeEditor,
  );
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeEditor();
  });
  editor.addEventListener(
    "input",
    ({ target }) =>
      target instanceof HTMLInputElement &&
      fieldErrors.clearIfMatching(target.name),
  );
  editor.addEventListener("submit", (event) => {
    event.preventDefault();
    storageError.hidden = true;
    const contact = readContact(editor);
    const issue = getContactIssue(editor, contact);
    if (issue) {
      fieldErrors.show(...issue);
      return;
    }
    if (!updateContact(contact)) {
      storageError.textContent =
        "Couldn’t save contact details. Please try again.";
      storageError.hidden = false;
      return;
    }
    renderContact(contact);
    closeEditor();
  });

  return {
    render(saved: Contact) {
      renderContact(saved);
      details.open = false;
    },
    close: closeEditor,
  };
}
