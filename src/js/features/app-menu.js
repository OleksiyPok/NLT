// The menu (three dots) in the top right corner: help, settings, "About" window.
// The elements are found by their ids (see index.html); the windows are opened by events of the bus.
import { EventTypes } from "../core/event-types.js";

export function createAppMenu({ bus, getTexts }) {
  const byId = (id) => document.getElementById(id);
  const btn = byId("menuBtn");
  const menu = byId("appMenu");
  const aboutModal = byId("aboutAppModal");

  const isMenuOpen = () => !!menu && !menu.classList.contains("hidden");
  const isAboutOpen = () => !!aboutModal && !aboutModal.classList.contains("hidden");

  function openMenu() {
    if (!menu || isMenuOpen()) return;
    menu.classList.remove("hidden");
    btn?.setAttribute("aria-expanded", "true");
    menu.querySelector(".app-menu-item")?.focus({ preventScroll: true });
  }

  function closeMenu() {
    if (!menu || !isMenuOpen()) return;
    menu.classList.add("hidden");
    btn?.setAttribute("aria-expanded", "false");
  }

  function openAbout() {
    // The version is the one shown under the title of the app
    const version = byId("version")?.textContent || "";
    if (byId("aboutVersion")) byId("aboutVersion").textContent = version;
    aboutModal?.classList.remove("hidden");
  }

  const closeAbout = () => aboutModal?.classList.add("hidden");

  // Texts of the selected interface language
  function updateTexts(t) {
    const set = (id, value) => {
      const el = byId(id);
      if (el && value) el.textContent = value;
    };
    set("menuHelpText", t.helpBtnTitle);
    set("menuSettingsText", t.settingsTitle);
    set("menuAboutText", t.aboutLabel);
    set("aboutTitle", t.aboutLabel);
    set("aboutDescription", t.aboutDescription);
    set("aboutAuthorLabel", t.aboutAuthorLabel);
    if (btn && t.menuBtnTitle) {
      btn.title = t.menuBtnTitle;
      btn.setAttribute("aria-label", t.menuBtnTitle);
    }
    const close = byId("aboutAppCloseBtn");
    if (close && t.closeBtnTitle) {
      close.title = t.closeBtnTitle;
      close.setAttribute("aria-label", t.closeBtnTitle);
    }
  }

  function init() {
    if (!btn || !menu) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isMenuOpen()) closeMenu();
      else openMenu();
    });

    const actions = {
      help: () => bus.emit(EventTypes.UI_HELP_MODAL_OPEN),
      settings: () => bus.emit(EventTypes.UI_SETTINGS_MODAL_OPEN),
      about: () => bus.emit(EventTypes.UI_ABOUT_MODAL_OPEN),
    };
    menu.addEventListener("click", (e) => {
      const item = e.target.closest("[data-action]");
      if (!item || item.disabled) return;
      closeMenu();
      actions[item.dataset.action]?.();
    });

    // Arrow keys move between the items
    menu.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const items = [...menu.querySelectorAll(".app-menu-item:not(:disabled)")];
      const i = items.indexOf(document.activeElement);
      const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[next].focus();
    });

    // A click anywhere else closes the menu
    document.addEventListener("click", (e) => {
      if (isMenuOpen() && !menu.contains(e.target)) closeMenu();
    });

    byId("aboutAppCloseBtn")?.addEventListener("click", () => bus.emit(EventTypes.UI_ABOUT_MODAL_CLOSE));
    aboutModal?.addEventListener("click", (e) => {
      if (e.target === aboutModal) bus.emit(EventTypes.UI_ABOUT_MODAL_CLOSE);
    });
  }

  return { init, updateTexts, isMenuOpen, closeMenu, isAboutOpen, openAbout, closeAbout };
}
