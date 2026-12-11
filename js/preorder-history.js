import {
  loadSessionPreorders,
  removeSessionPreorder,
} from "./preorder-storage.js";

export function setupPreorderHistory({
  history,
  requestList,
  isPending,
  onEdit,
  onRemove,
}) {
  function render() {
    requestList.replaceChildren();
    for (const preorder of loadSessionPreorders()) {
      const entry = document.createElement("li");
      const summary = document.createElement("div");
      summary.className = "preorder-history-summary";
      summary.id = "preorder-selection-" + (requestList.children.length + 1);
      const [title, pickup] = preorder.order
        ? preorder.summary.split(" · ", 2)
        : [preorder.summary];
      const heading = document.createElement("strong");
      heading.textContent = title;
      summary.append(heading);
      if (pickup) {
        const details = document.createElement("p");
        details.textContent = pickup;
        summary.append(details);
      }

      const actions = document.createElement("div");
      actions.className = "preorder-history-actions";
      const availableActions = preorder.order ? ["Edit", "Remove"] : ["Remove"];
      for (const label of availableActions) {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.action = label.toLowerCase();
        button.dataset.id = preorder.id;
        button.setAttribute("aria-describedby", summary.id);
        button.textContent = label;
        actions.append(button);
      }
      entry.append(summary, actions);
      requestList.append(entry);
    }
    history.hidden = requestList.children.length === 0;
  }

  requestList.addEventListener("click", ({ target }) => {
    if (isPending()) return;
    const button = target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    if (button.dataset.action === "remove") {
      const row = button.closest("li");
      const rowIndex = Array.from(requestList.children).indexOf(row);
      const shouldRestoreFocus = document.activeElement === button;
      if (!removeSessionPreorder(id)) {
        onRemove(false, id);
        return;
      }
      onRemove(true, id);
      if (shouldRestoreFocus) {
        const nextRow =
          requestList.children[rowIndex] ?? requestList.lastElementChild;
        const nextControl = nextRow?.querySelector('[data-action="remove"]');
        (nextControl ?? document.querySelector('[type="submit"]'))?.focus();
      }
      return;
    }

    const saved = loadSessionPreorders().find((item) => item.id === id);
    if (saved?.order) onEdit(saved);
  });

  return render;
}
