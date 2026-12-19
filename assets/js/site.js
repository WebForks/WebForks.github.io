/* ==========================================================================
   ethanliu.dev — Theme (Dark/Light) & NSFW Projects Toggle
   ========================================================================== */

(function () {
  var THEME_KEY = "ethanliu-theme";
  var NSFW_KEY = "ethanliu-show-nsfw";
  var root = document.documentElement;

  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch (_) {}
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    var isDark = theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    });
  }

  applyTheme(getPreferredTheme());

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (_) {}
      applyTheme(next);
    });
  });

  // NSFW Projects Toggle (persists across pages, filters project list on homepage)
  var nsfwCheckboxes = document.querySelectorAll("[data-nsfw-toggle]");
  var projectList = document.getElementById("project-list");

  function applyNsfw(show) {
    nsfwCheckboxes.forEach(function (cb) {
      cb.checked = show;
    });
    if (projectList) {
      projectList.classList.toggle("show-nsfw", show);
    }
  }

  if (nsfwCheckboxes.length) {
    var savedNsfw = false;
    try {
      savedNsfw = localStorage.getItem(NSFW_KEY) === "true";
    } catch (_) {}
    applyNsfw(savedNsfw);

    nsfwCheckboxes.forEach(function (cb) {
      cb.addEventListener("change", function () {
        var show = Boolean(cb.checked);
        try {
          localStorage.setItem(NSFW_KEY, String(show));
        } catch (_) {}
        applyNsfw(show);
      });
    });
  }
})();
