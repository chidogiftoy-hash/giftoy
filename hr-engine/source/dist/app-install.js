(() => {
  const byId = id => document.getElementById(id);
  const guide = byId('install-guide');
  const install = byId('native-install');
  const installState = byId('install-state');
  const share = byId('share-app');
  const shareState = byId('share-state');
  const field = byId('share-url');
  // Always share the public entrance, including when opened inside a preview.
  const publicUrl = document.querySelector('link[rel="canonical"]').href;
  field.value = publicUrl;
  share.hidden = false;

  const display = window.matchMedia('(display-mode: standalone)');
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  byId('iphone-guide').hidden = /Android/i.test(ua);
  byId('android-guide').hidden = ios;
  let installed = false;
  let installPrompt = null;

  function showInstallOptions() {
    const inApp = installed || display.matches || navigator.standalone === true;
    install.hidden = inApp || !installPrompt;
    guide.hidden = inApp || !!installPrompt;
    installState.hidden = !inApp;
    installState.textContent = inApp ? 'CHIDO HR დაყენებულია.' : '';
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    showInstallOptions();
  });
  install.addEventListener('click', async () => {
    const event = installPrompt;
    if (!event || install.disabled) return;
    install.disabled = true;
    try {
      await event.prompt();
      await event.userChoice;
    } catch {
      guide.open = true;
    } finally {
      if (installPrompt === event) installPrompt = null;
      install.disabled = false;
      showInstallOptions();
    }
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    installPrompt = null;
    showInstallOptions();
  });
  if (display.addEventListener) display.addEventListener('change', showInstallOptions);
  showInstallOptions();

  share.addEventListener('click', async () => {
    shareState.textContent = '';
    byId('manual-share').hidden = true;
    if (navigator.share) {
      try {
        await navigator.share({title: 'CHIDO HR', url: publicUrl});
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(publicUrl);
      shareState.textContent = 'ბმული დაკოპირდა. ჩასვი ის მიმოწერაში.';
    } catch {
      byId('manual-share').hidden = false;
      field.focus();
      field.select();
      shareState.textContent = 'დააკოპირე მონიშნული ბმული.';
    }
  });
})();
