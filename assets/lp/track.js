/* The Tennis GOAT — rastreio dos botões do Discord (Meta Pixel + GA4)
   O link e o nome da variação vêm do <body data-discord="..." data-variant="...">

   Meta Pixel (mesmo funil da landing principal):
   PageView → no <head> · ViewContent → 3s na página ou primeira rolagem
   AddToCart → primeiro toque/hover num botão do Discord
   InitiateCheckout + AddPaymentInfo + Purchase → clique num botão do Discord
   GA4: discord_click { botao, variante } */
(function () {
  var body = document.body;
  var DISCORD_URL = body.dataset.discord;
  var VARIANT = body.dataset.variant || 'principal';
  var BASE = {
    content_name: 'The Tennis GOAT - Free Daily Picks',
    content_category: 'Discord Community',
    content_ids: ['tennis-goat-discord'],
    content_type: 'product',
    value: 0,
    currency: 'USD',
    variant: VARIANT
  };
  var fired = {};
  var visit = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function track(name) {
    if (fired[name] || typeof fbq !== 'function') return;
    fired[name] = true;
    fbq('track', name, BASE, { eventID: name + '.' + visit });
  }

  var vcTimer = setTimeout(function () { track('ViewContent'); }, 3000);
  window.addEventListener('scroll', function () { clearTimeout(vcTimer); track('ViewContent'); }, { once: true, passive: true });

  function intent() { track('ViewContent'); track('AddToCart'); }

  document.querySelectorAll('.btn-discord').forEach(function (a) {
    a.setAttribute('href', DISCORD_URL);
    a.addEventListener('mouseenter', intent);
    a.addEventListener('touchstart', intent, { passive: true });
    a.addEventListener('focus', intent);

    a.addEventListener('click', function (e) {
      if (typeof gtag === 'function') {
        gtag('event', 'discord_click', { botao: a.dataset.local || 'botao', variante: VARIANT, transport_type: 'beacon' });
      }
      var newTab = e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1;
      intent();
      track('InitiateCheckout');
      track('AddPaymentInfo');
      track('Purchase');
      if (newTab) return;
      e.preventDefault();
      setTimeout(function () { window.location.href = DISCORD_URL; }, 350);
    });
  });
})();
