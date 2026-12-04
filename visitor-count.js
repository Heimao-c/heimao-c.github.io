(() => {
  const output = document.querySelector("[data-visitor-count]");
  if (!output || location.origin !== "https://heimao-c.github.io") return;

  const endpoint = "https://events.vercount.one/api/v2/log";
  const site = location.origin + "/";
  const cookieName = "vercount_uv_heimao-c_github_io";
  const cookieScope = "; Path=/; SameSite=Lax; Secure";
  const unavailable = output.textContent;
  const loading = document.documentElement.lang === "zh-CN" ? "加载中…" : "Loading…";
  output.textContent = loading;

  async function updateVisitors() {
    const knownVisitor = document.cookie.split("; ").includes(cookieName + "=1");
    let canCount = knownVisitor;
    if (!knownVisitor && navigator.cookieEnabled) {
      document.cookie = cookieName + "=pending; Max-Age=60" + cookieScope;
      canCount = document.cookie.split("; ").includes(cookieName + "=pending");
    }
    const url = canCount ? endpoint : endpoint + "?url=" + encodeURIComponent(site);
    const options = {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(20000) : undefined
    };
    if (canCount) {
      options.method = "POST";
      options.headers = { "Content-Type": "application/json" };
      options.body = JSON.stringify({ url: site, isNewUv: !knownVisitor });
    }

    const response = await fetch(url, options);
    if (!response.ok) return;
    const { status, data } = await response.json();
    if (status !== "success" || !data || !Number.isSafeInteger(data.site_uv) || data.site_uv < 0) return;

    if (canCount && !knownVisitor) {
      document.cookie = cookieName + "=1; Max-Age=31536000" + cookieScope;
    }
    output.textContent = data.site_uv.toLocaleString(document.documentElement.lang);
  }

  // Opening both languages in parallel should count a first visit only once.
  const update = navigator.locks
    ? navigator.locks.request("homepage-visitor-count", updateVisitors)
    : updateVisitors();
  function restoreFallback() {
    if (output.textContent === loading) output.textContent = unavailable;
  }
  update.then(restoreFallback, restoreFallback);
})();
