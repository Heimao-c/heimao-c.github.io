(() => {
  const output = document.querySelector("[data-page-views]");
  if (!output || location.origin !== "https://heimao-c.github.io") return;

  const endpoint = "https://events.vercount.one/api/v2/log";
  const site = location.origin + "/";
  const cookieName = "vercount_uv_heimao-c_github_io";
  const cookieScope = "; Path=/; SameSite=Lax; Secure";
  const unavailable = output.textContent;
  const loading = document.documentElement.lang === "zh-CN" ? "加载中…" : "Loading…";

  function identifyNewVisitor() {
    try {
      if (!navigator.cookieEnabled || document.cookie.split("; ").includes(cookieName + "=1")) return false;
      document.cookie = cookieName + "=pending; Max-Age=60" + cookieScope;
      return document.cookie.split("; ").includes(cookieName + "=pending");
    } catch {
      return false;
    }
  }

  async function recordPageView() {
    const isNewVisitor = identifyNewVisitor();
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: site, isNewUv: isNewVisitor }),
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(20000) : undefined
    });
    if (!response.ok) throw new Error("Could not record page view");
    const { status, data } = await response.json();
    if (status !== "success" || !data || !Number.isSafeInteger(data.site_pv) || data.site_pv < 0) {
      throw new Error("Invalid page view total");
    }
    output.textContent = data.site_pv.toLocaleString(document.documentElement.lang);
    if (isNewVisitor) {
      document.cookie = cookieName + "=1; Max-Age=31536000" + cookieScope;
    }
  }

  function updateCounter() {
    output.textContent = loading;
    const update = navigator.locks
      ? navigator.locks.request("homepage-visitor-count", recordPageView)
      : recordPageView();
    update.catch(() => { if (output.textContent === loading) output.textContent = unavailable; });
  }

  updateCounter();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) updateCounter();
  });
})();
