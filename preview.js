// The sit-to-stand recording is available only in the owner's local checkout.
const isLocalPreview =
  location.protocol === "file:" ||
  (["127.0.0.1", "localhost", "[::1]"].includes(location.hostname) &&
    new URLSearchParams(location.search).get("preview") === "1");

if (isLocalPreview) {
  const gallery = document.getElementById("extra-local-motion");
  const poster = new Image();
  poster.addEventListener("load", () => {
    const caption = document.createElement("figcaption");
    caption.textContent = document.documentElement.lang === "en"
      ? "Multi-view fusion of a sit-to-stand sequence"
      : "坐下起立动作的多视角人体融合";
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = poster.src;
    video.src = "assets/local-preview/multi-view-fusion.mp4";
    video.setAttribute("aria-label", caption.textContent);
    const figure = document.createElement("figure");
    figure.append(video, caption);
    gallery.append(figure);
    gallery.hidden = false;
  }, {once: true});
  poster.src = "assets/local-preview/multi-view-fusion.webp";
}
