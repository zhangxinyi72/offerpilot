(function () {
  function boot() {
    if (!window.LucyApi) {
      console.error('LucyApi is missing.');
      return;
    }

    if (!window.LucyChat) {
      console.error('LucyChat is missing.');
      return;
    }

    window.__lucyChatbox = window.LucyChat.mount();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
