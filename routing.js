// Retain bookmarks to the section pages from the earlier site.
const destination = new URL(document.getElementById("section-link").href);
destination.search = location.search;
if (location.hash) destination.hash = location.hash;
location.replace(destination.href);
