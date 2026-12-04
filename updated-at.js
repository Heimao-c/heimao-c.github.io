async function showPublicationTime() {
  const time = document.querySelector("[data-updated]");
  if (!time || !/^https?:$/.test(location.protocol)) return;

  try {
    const response = await fetch(location.pathname, { method: "HEAD" });
    const modified = Date.parse(response.headers.get("Last-Modified"));
    if (!response.ok || !Number.isFinite(modified)) return;

    const options = {
      year: "numeric", month: "long", day: "numeric", hour: "2-digit",
      minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Shanghai"
    };
    const date = new Date(modified);
    const locale = document.documentElement.lang === "en" ? "en-GB" : "zh-CN";
    time.textContent = new Intl.DateTimeFormat(locale, options).format(date) + " (UTC+8)";
    time.dateTime = date.toISOString();
  } catch {
    // The date included in the page stays visible offline.
  }
}

showPublicationTime();
