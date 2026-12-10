/* Loads page-specific markup from the content folder before site behaviour starts. */
(function () {
  "use strict";
  var main = document.querySelector("main[data-page-content]");
  if (!main) {
    window.SOLVERA_CONTENT_READY = true;
    document.dispatchEvent(new Event("solvera:content-ready"));
    return;
  }
  var page = main.getAttribute("data-page-content");
  fetch("content/" + encodeURIComponent(page) + ".html")
    .then(function (response) {
      if (!response.ok) throw new Error("Page content could not be loaded.");
      return response.text();
    })
    .then(function (markup) { main.innerHTML = markup; })
    .catch(function () {
      main.innerHTML = '<section class="section"><div class="container"><p>The page content could not be loaded. Please refresh the page.</p></div></section>';
    })
    .finally(function () {
      main.removeAttribute("aria-busy");
      window.SOLVERA_CONTENT_READY = true;
      document.dispatchEvent(new Event("solvera:content-ready"));
    });
})();
