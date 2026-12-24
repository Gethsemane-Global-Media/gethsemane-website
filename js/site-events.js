/* Counts the actions that matter to the church in Vercel Web Analytics (Custom events).
   Never send a name, phone, email, account number or anything a visitor typed. */
(function () {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  var page = location.pathname.replace(/^\/|\.html$/g, '').replace(/^index$/, '') || 'home';
  function track(name, data) { data = data || {}; data.page = page; try { window.va('event', { name: name, data: data }); } catch (e) {} }

  /* Tagged links: gethsemaneglobal.org/gsom?utm_source=whatsapp shows where a visit came from */
  try {
    var q = new URLSearchParams(location.search), src = (q.get('utm_source') || '').toLowerCase();
    if (/^[a-z0-9_-]{2,30}$/.test(src)) {
      var from = { source: src }, camp = (q.get('utm_campaign') || '').toLowerCase();
      if (/^[a-z0-9_-]{2,40}$/.test(camp)) from.campaign = camp;
      track('Came from a tagged link', from);
    }
  } catch (e) {}

  /* GSOM: the welcome page opens only after a registration is sent. Count each one once per browser tab. */
  if (page === 'welcome') { try { if (sessionStorage.getItem('gsomReg') && !sessionStorage.getItem('gsomCounted')) { sessionStorage.setItem('gsomCounted', '1'); track('GSOM registration sent'); } } catch (e) {} }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a,button'); if (!t) return;
    if (t.matches('.give .copy')) return track('Giving details copied', { item: (t.getAttribute('aria-label') || '').replace(/^Copy /, '').replace(/ (account number|SWIFT code)$/, '') });
    if (t.hasAttribute('data-store')) return track('App store button pressed', { store: t.getAttribute('data-store') });
    var h = t.getAttribute('href') || ''; if (!h) return;
    if (/giving-banner/.test(h)) return track('Giving details copied', { item: 'Giving card' });
    if (/^mailto:/.test(h)) return track('Contact pressed', { by: 'Email' });
    if (/^tel:/.test(h)) return track('Contact pressed', { by: 'Phone' });
    if (/(^|\/)register(\.html)?([?#]|$)/.test(h) && page !== 'terms') return track('GSOM apply pressed');
    var u; try { u = new URL(h, location.href); } catch (x) { return; }
    var host = u.hostname.replace(/^www\./, '');
    var card = t.closest('.sr-card,.sm');
    if (card) { var b = card.querySelector('b'); return track('Message opened', { title: b ? b.textContent.trim().slice(0, 120) : '', on: /youtu/.test(host) ? 'YouTube' : host === 't.me' ? 'Telegram' : 'Sermons page' }); }
    if (host === 'app.gethsemaneglobal.org') return track('App opened');
    if (host === 'google.com' && /^\/maps/.test(u.pathname)) return track('Directions opened');
    if (host === 'wa.me') return track('Contact pressed', { by: 'WhatsApp' });
    if (host === 'chat.whatsapp.com') return track('GSOM WhatsApp group opened');
    var social = { 't.me': 'Telegram', 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'youtube.com': 'YouTube' }[host];
    if (social) track('Social page opened', { on: social });
  }, true);

  /* The prayer form isn't connected yet: this only counts how many people tried to use it. */
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'prayer-form') { var m = document.getElementById('pr-msg'); if (m && m.value.trim()) track('Prayer form used'); }
  }, true);
})();
