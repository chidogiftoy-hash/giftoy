{{-- ძველი გვერდის ნაცვლად ახალი: ტელეფონის მეხსიერებიდან ამოსული ან დიდხანს დამალული გვერდი თავისით ახლდება --}}
<script>
(function(){
  if (window.__gtFresh) return; window.__gtFresh = 1;
  var BACK = 30 * 1000;        // "უკან"-ით დაბრუნება: 30 წამზე მეტი თუ გავიდა
  var AWAY = 10 * 60 * 1000;   // სხვა აპში/ჩანართში: 10 წუთზე მეტი თუ გავიდა
  var SKIP = /(checkout|\/pay|bog|tbc|finish|receipt|invoice|payment)/i;
  var hiddenAt = 0;
  function typed(){ // ნაწერი ტექსტი არ დაიკარგოს
    var f = document.querySelectorAll('input,textarea,select');
    for (var i = 0; i < f.length; i++) { var x = f[i], t = (x.type||'').toLowerCase();
      if (t === 'hidden' || t === 'submit' || t === 'button') continue;
      if (t === 'checkbox' || t === 'radio') { if (x.checked !== x.defaultChecked) return true; continue; }
      if (x.tagName === 'SELECT') { for (var j = 0; j < x.options.length; j++) if (x.options[j].selected !== x.options[j].defaultSelected) return true; continue; }
      if (x.value !== x.defaultValue) return true; }
    return false;
  }
  function fresh(){
    if (SKIP.test(location.pathname) || typed()) return;
    try { location.replace(location.href); } catch (e) { location.reload(); }
  }
  window.addEventListener('pagehide', function(){ hiddenAt = Date.now(); });
  window.addEventListener('pageshow', function(e){
    if (e.persisted && hiddenAt && Date.now() - hiddenAt > BACK) fresh();
  });
  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt > AWAY) fresh();
  });
})();
</script>
