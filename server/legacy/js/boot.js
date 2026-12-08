document.addEventListener("click", (event) => {
  if (event.target.closest("[data-retry]")) HK.render();
});
addEventListener("DOMContentLoaded", () => HK.boot());
