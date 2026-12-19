const toggle = document.getElementById("hud-menu-toggle");
const header = toggle.closest(".top-hud");

toggle.addEventListener("click", () => {
  const expanded = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!expanded));
});

header.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || event.defaultPrevented ||
      toggle.getAttribute("aria-expanded") !== "true" || toggle.offsetWidth === 0) {
    return;
  }

  event.stopPropagation();
  toggle.setAttribute("aria-expanded", "false");
  toggle.focus();
});

toggle.hidden = false;
