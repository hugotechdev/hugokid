/* Starts the app after every deferred script has loaded (kept out of index.html so the page needs no inline script). */
document.addEventListener('click', event => { if (event.target.closest('[data-retry]')) HK.render(); });
addEventListener('DOMContentLoaded', () => HK.boot());
