/* ==========================================================================
   ethanliu.dev — Project title & body loaded from content.md
   ========================================================================== */

(function () {
  var contentEl = document.querySelector("[data-project-content]");
  if (!contentEl) return;

  var titleEl = document.querySelector("[data-project-title]");
  var source = contentEl.getAttribute("data-project-content") || "content.md";

  function setTitle(markdownHeading) {
    var inline;
    if (window.marked && typeof window.marked.parseInline === "function") {
      inline = window.marked.parseInline(markdownHeading);
    } else {
      var span = document.createElement("span");
      span.textContent = markdownHeading;
      inline = span.innerHTML;
    }
    if (titleEl) titleEl.innerHTML = inline;
    var plain = titleEl ? titleEl.textContent : markdownHeading;
    document.title = plain.trim() + " — ethan liu";
  }

  fetch(source, { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.text();
    })
    .then(function (markdown) {
      if (!window.marked) throw new Error("Markdown renderer unavailable");

      var lines = markdown.replace(/\r\n?/g, "\n").split("\n");
      var i = 0;
      while (i < lines.length && lines[i].trim() === "") i++;

      // First non-empty line of the form "# Title" becomes the page heading.
      if (i < lines.length && lines[i].indexOf("# ") === 0) {
        setTitle(lines[i].slice(2).trim());
        lines.splice(i, 1);
      }

      contentEl.innerHTML = window.marked.parse(lines.join("\n"));
      document.dispatchEvent(new CustomEvent("project:content-ready"));
    })
    .catch(function (error) {
      contentEl.innerHTML =
        '<p>Unable to load <code>' + source + '</code>. Add a Markdown file next to this page.</p>';
      if (window.console && console.error) console.error("Project markdown failed:", error);
    });
})();
