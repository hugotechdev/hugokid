const WebUpdate = {
  mine: (() => {
    const s = document.querySelector('script[src*="js/ui.js?v="]');
    return s ? s.getAttribute("src").split("?v=")[1] || "" : "";
  })(),
  last: 0,
  async check() {
    if (window.HugoNative || !this.mine || Date.now() - this.last < 6e4 || document.getElementById("web-update")) return;
    this.last = Date.now();
    try {
      const r = await fetch("/api/version", { cache: "no-store" });
      const v = r.ok ? (await r.json()).version : "";
      if (v && v !== this.mine) this.show(v);
    } catch (e) {
    }
  },
  show(v) {
    const bar = document.createElement("div");
    bar.id = "web-update";
    bar.setAttribute("role", "status");
    bar.innerHTML = "<span>".concat(icon("download", 20), '</span><b>A new version of HUGO KID is ready</b><button class="btn small">Update now</button>');
    bar.querySelector("button").onclick = () => location.reload();
    document.body.appendChild(bar);
  }
};
addEventListener("DOMContentLoaded", () => {
  setTimeout(() => WebUpdate.check(), 4e3);
  setInterval(() => WebUpdate.check(), 20 * 6e4);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) WebUpdate.check();
  });
});
