const languageLinks = document.querySelectorAll(".language-switch a");

// Old bookmarks pointed to sections of the single-page site.
const previousSections = new Map([
  ["research", "research"], ["research-title", "research"],
  ["work", "projects"], ["work-title", "projects"], ["motion-retargeting", "projects"],
  ["about", "background"], ["about-title", "background"]
]);

function syncLanguageLinks() {
  const section = window.location.hash.slice(1);
  if (document.querySelector(".home-page") && previousSections.has(section)) {
    const suffix = document.documentElement.lang === "zh-CN" ? "-zh" : "";
    location.replace(previousSections.get(section) + suffix + ".html" + location.hash);
    return;
  }
  for (const link of languageLinks) {
    link.hash = window.location.hash;
  }
}

syncLanguageLinks();
window.addEventListener("hashchange", syncLanguageLinks);
