function updateLanguageLinks() {
  for (const link of document.querySelectorAll(".language-switch a")) {
    link.hash = location.hash;
    link.search = location.search;
  }
}

updateLanguageLinks();
window.addEventListener("hashchange", updateLanguageLinks);
