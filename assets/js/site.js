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
  var nsfwDialog = null;

  function applyNsfw(show) {
    nsfwCheckboxes.forEach(function (cb) {
      cb.checked = show;
    });
    if (projectList) {
      projectList.classList.toggle("show-nsfw", show);
    }
  }

  function saveNsfw(show) {
    try {
      localStorage.setItem(NSFW_KEY, String(show));
    } catch (_) {}
    applyNsfw(show);
  }

  function getNsfwDialog() {
    if (nsfwDialog) return nsfwDialog;
    nsfwDialog = document.createElement("dialog");
    nsfwDialog.className = "nsfw-dialog";
    nsfwDialog.setAttribute("aria-labelledby", "nsfw-dialog-title");
    nsfwDialog.innerHTML =
      '<div class="nsfw-dialog-body">' +
        '<h2 id="nsfw-dialog-title">NSFW content warning</h2>' +
        '<p>Are you sure? This will enable NSFW projects and content that are definitely not safe for work.</p>' +
        '<p class="nsfw-dialog-note">Continue only if you are in an appropriate setting and comfortable viewing adult content.</p>' +
        '<div class="nsfw-dialog-actions">' +
          '<button type="button" class="nsfw-dialog-btn" data-nsfw-cancel>Cancel</button>' +
          '<button type="button" class="nsfw-dialog-btn nsfw-dialog-btn-danger" data-nsfw-proceed>Proceed</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(nsfwDialog);
    nsfwDialog.querySelector("[data-nsfw-cancel]").addEventListener("click", function () {
      closeNsfwDialog(false);
    });
    nsfwDialog.querySelector("[data-nsfw-proceed]").addEventListener("click", function () {
      closeNsfwDialog(true);
    });
    nsfwDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeNsfwDialog(false);
    });
    nsfwDialog.addEventListener("click", function (event) {
      if (event.target === nsfwDialog) closeNsfwDialog(false);
    });
    return nsfwDialog;
  }

  function openNsfwDialog() {
    var dialog = getNsfwDialog();
    if (dialog.open) return;
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else if (window.confirm("NSFW content warning: this content is definitely not safe for work. Continue?")) {
      saveNsfw(true);
    } else {
      saveNsfw(false);
    }
  }

  function closeNsfwDialog(proceed) {
    if (nsfwDialog && nsfwDialog.open) nsfwDialog.close();
    saveNsfw(proceed);
  }

  if (nsfwCheckboxes.length) {
    var savedNsfw = false;
    try {
      savedNsfw = localStorage.getItem(NSFW_KEY) === "true";
    } catch (_) {}
    applyNsfw(savedNsfw);

    nsfwCheckboxes.forEach(function (cb) {
      cb.addEventListener("change", function () {
        if (cb.checked) {
          // Hold the switch off until the confirmation dialog is accepted.
          applyNsfw(false);
          openNsfwDialog();
        } else {
          saveNsfw(false);
        }
      });
    });
  }
})();
