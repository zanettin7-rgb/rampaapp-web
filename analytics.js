// Estatísticas de uso do site (PostHog). Anônimo: sem gravação de tela, sem cookies.
// Conta visitas por página, origem (Google, WhatsApp, Instagram...) e cliques como "Baixar" e "Abrir no app".
// A chave abaixo é pública (só permite ENVIAR eventos), feita para ficar no site.
(function () {
  var CHAVE = 'phc_qiycRU5vYzw9egcPwBBZd5M7VSmxDLqEHaYFEvQhy832';
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return; // não conta testes locais

  // carregador oficial do PostHog (versão reduzida do snippet)
  !function (t, e) { var o, n, p, r; e.__SV || (window.posthog = e, e._i = [], e.init = function (i, s, a) { function g(t, e) { var o = e.split("."); 2 == o.length && (t = t[o[0]], e = o[1]), t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } } (p = t.createElement("script")).type = "text/javascript", p.crossOrigin = "anonymous", p.async = !0, p.src = s.api_host.replace(".i.posthog.com", "-assets.i.posthog.com") + "/static/array.js", (r = t.getElementsByTagName("script")[0]).parentNode.insertBefore(p, r); var u = e; for (void 0 !== a ? u = e[a] = [] : a = "posthog", u.people = u.people || [], u.toString = function (t) { var e = "posthog"; return "posthog" !== a && (e += "." + a), t || (e += " (stub)"), e }, u.people.toString = function () { return u.toString(1) + ".people (stub)" }, o = "init capture register register_once unregister identify reset opt_out_capturing opt_in_capturing get_distinct_id".split(" "), n = 0; n < o.length; n++)g(u, o[n]); e._i.push([i, s, a]) }, e.__SV = 1) }(document, window.posthog || []);

  posthog.init(CHAVE, {
    api_host: 'https://us.i.posthog.com',
    person_profiles: 'identified_only', // visitantes anônimos não viram "pessoa" cadastrada
    persistence: 'localStorage',        // sem cookies
    disable_session_recording: true,
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: true,                  // cliques em links e botões (ex.: "Baixar", "Ver detalhes")
  });

  // identifica de onde a pessoa está vendo: app web instalado na tela de início ou navegador
  var instalado = window.matchMedia && (matchMedia('(display-mode: standalone)').matches || navigator.standalone);
  posthog.register({ plataforma_site: instalado ? 'app_web_instalado' : 'navegador' });

  // atalho para as páginas registrarem eventos próprios
  window.registrarEvento = function (nome, dados) { try { posthog.capture(nome, dados || {}); } catch (_) {} };

  // clique em qualquer link da Play Store = interesse em baixar o app
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="play.google.com"]');
    if (a) window.registrarEvento('clique_baixar_app', { pagina: location.pathname, texto: (a.textContent || '').trim().slice(0, 60) });
  }, true);
})();
