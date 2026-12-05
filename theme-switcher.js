(() => {
  "use strict";

  const root = document.documentElement;
  const selector = document.getElementById("theme-select");

  const THEMES = {
    strawberry: "Strawberry Milk",
    sakura: "Neon Sakura"
  };

  function applyTheme(theme) {
    if (!Object.prototype.hasOwnProperty.call(THEMES, theme)) {
      theme = "strawberry";
    }

    root.dataset.theme = theme;
    selector.value = theme;

    try {
      localStorage.setItem("yumi-theme", theme);
    } catch (error) {
      // Страница продолжит работать без сохранения темы.
    }
  }

  let savedTheme = "strawberry";

  try {
    savedTheme = localStorage.getItem("yumi-theme") || "strawberry";
  } catch (error) {
    // Используем стандартную тему.
  }

  applyTheme(savedTheme);

  selector.addEventListener("change", () => {
    applyTheme(selector.value);
  });

  window.ThemeSwitcher = {
    apply: applyTheme,
    themes: THEMES
  };
})();