const isLocalPreview =
  location.protocol === "file:" ||
  (["127.0.0.1", "localhost", "[::1]"].includes(location.hostname) &&
    new URLSearchParams(location.search).get("preview") === "1");

if (isLocalPreview) {
  const gallery = document.getElementById("local-motion-demos");
  const template = document.getElementById("local-motion-template");
  const poster = new Image();
  poster.addEventListener("load", () => {
    gallery.append(template.content.cloneNode(true));
    gallery.hidden = false;
  }, { once: true });
  poster.src = template.content.querySelector("video").poster;
}
