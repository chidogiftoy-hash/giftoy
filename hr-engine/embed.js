/* CHIDO HR inside Laravel: the one place where the hosted copy differs from the original pages. */
(() => {
  'use strict';
  // "Letter to the director" is opened by the director through an SMS sign-in on a separate address.
  // Laravel is the only sign-in here, so nobody could read such a letter: the page says so instead of accepting one.
  const closed = () => '<div class="card empty" style="padding:22px;line-height:1.6"><b>კონფიდენციალური წერილები გამორთულია</b><br>ამ ვერსიაში წერილს ვერავინ გახსნიდა, ამიტომ გაგზავნა შეუძლებელია. დირექტორს მისწერე სამსახურებრივ ჩატში.</div>';
  try { dletterView = closed; } catch { }
  const style = document.createElement('style');
  style.textContent = '[data-k="dletter"],.ci-dir,.dlcc{display:none!important}';
  document.head.appendChild(style);
})();
