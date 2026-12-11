import {
  loadSessionPreorders,
  removeSessionPreorder,
} from "./preorder-storage.js";

const svgNamespace = "http://www.w3.org/2000/svg";
const actionIcons = {
  Edit: "m14 6 4 4M4 20l4-1L20 7l-4-4L4 15z",
  Remove: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5",
};

export function setupPreorderHistory({
  history,
  trigger,
  isPending,
  onEdit,
  onRemove,
}) {
  const requestList = history.querySelector("ul");
  const empty = history.querySelector(".preorder-history-empty");
  const status = history.querySelector(".preorder-history-status");
  const closeButton = history.querySelector("button");

  trigger.addEventListener("click", () => {
    if (isPending()) return;
    status.textContent = "";
    history.showModal();
  });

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
        button.setAttribute("aria-label", label);
        button.title = label;
        const icon = document.createElementNS(svgNamespace, "svg");
        icon.setAttribute("class", "icon");
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.setAttribute("aria-hidden", "true");
        const path = document.createElementNS(svgNamespace, "path");
        path.setAttribute("d", actionIcons[label]);
        icon.append(path);
        button.append(icon);
        actions.append(button);
      }
      entry.append(summary, actions);
      requestList.append(entry);
    }
    empty.hidden = requestList.children.length > 0;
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
        status.textContent =
          "We couldn’t remove this preorder. Please try again.";
        return;
      }
      onRemove(id);
      render();
      status.textContent = "Preorder selection removed.";
      if (shouldRestoreFocus) {
        const nextRow =
          requestList.children[rowIndex] ?? requestList.lastElementChild;
        const nextControl = nextRow?.querySelector('[data-action="remove"]');
        (nextControl ?? closeButton).focus();
      }
      return;
    }

    const saved = loadSessionPreorders().find((item) => item.id === id);
    if (!saved?.order) return;
    history.close();
    onEdit(saved);
  });

  return render;
}
