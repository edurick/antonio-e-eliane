/*
 * Comportamento comum às variações do convite.
 * A marcação usa atributos data-* e o CSS de cada variação cuida da aparência.
 *
 *  data-bind="noiva"            preenche o texto a partir do config (aceita caminho: "local.nome")
 *  data-opener                  elemento que abre o convite ao ser tocado
 *  data-action="whatsapp|maps|pix"
 *  data-countdown + [data-unit="d|h|m"]
 *  data-pix-qr, data-copy="codigo|chave"
 *  data-sound-toggle
 *
 * Estados no <body>: .is-opening (animação de abertura) e .is-open (convite visível).
 */
(function () {
  var C = window.CONVITE;
  var body = document.body;
  var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function valor(caminho) {
    return caminho.split(".").reduce(function (obj, chave) {
      return obj ? obj[chave] : undefined;
    }, C);
  }

  // Textos
  document.querySelectorAll("[data-bind]").forEach(function (el) {
    var v = valor(el.getAttribute("data-bind"));
    if (v !== undefined) el.textContent = v;
  });

  // Links
  var linkWhats = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(C.mensagemConfirmacao);
  var linkMaps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.local.mapsBusca);
  var linkMapsFesta = C.festa
    ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.festa.mapsBusca)
    : linkMaps;
  document.querySelectorAll('[data-action="maps-festa"]').forEach(function (a) {
    a.href = linkMapsFesta;
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll('[data-action="whatsapp"]').forEach(function (a) {
    a.href = linkWhats;
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll('[data-action="maps"]').forEach(function (a) {
    a.href = linkMaps;
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.querySelectorAll('[data-action="pix"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var alvo = document.getElementById("pix");
      if (!alvo) return;
      e.preventDefault();
      alvo.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth", block: "start" });
    });
  });

  // Música
  var audio = null;
  var botaoSom = document.querySelector("[data-sound-toggle]");
  if (C.musica) {
    audio = new Audio(C.musica);
    audio.loop = true;
    audio.preload = "auto";
    audio.addEventListener("error", function () {
      audio = null;
      if (botaoSom) botaoSom.hidden = true;
    });
  }
  function atualizarBotaoSom() {
    if (!botaoSom) return;
    var tocando = audio && !audio.paused;
    botaoSom.classList.toggle("is-playing", !!tocando);
    botaoSom.setAttribute("aria-pressed", tocando ? "true" : "false");
    botaoSom.setAttribute("aria-label", tocando ? "Pausar música" : "Tocar música");
  }
  if (botaoSom) {
    botaoSom.hidden = true;
    botaoSom.addEventListener("click", function () {
      if (!audio) return;
      if (audio.paused) audio.play().catch(function () {});
      else audio.pause();
    });
  }
  if (audio) {
    audio.addEventListener("play", atualizarBotaoSom);
    audio.addEventListener("pause", atualizarBotaoSom);
  }

  // Abertura
  var opener = document.querySelector("[data-opener]");
  var aberto = false;
  function abrir() {
    if (aberto) return;
    aberto = true;
    if (audio) {
      // entrada suave (no iPhone o volume é fixo pelo sistema e isto é ignorado)
      audio.volume = 0.05;
      audio.play().catch(function () {});
      var subir = setInterval(function () {
        if (!audio) return clearInterval(subir);
        audio.volume = Math.min(1, audio.volume + 0.05);
        if (audio.volume >= 1) clearInterval(subir);
      }, 100);
      if (botaoSom) botaoSom.hidden = false;
    }
    var duracao = reduzMovimento ? 0 : parseInt((opener && opener.getAttribute("data-duration")) || "1600", 10);
    body.classList.add("is-opening");
    setTimeout(function () {
      body.classList.add("is-open");
      body.classList.remove("is-opening");
      document.dispatchEvent(new CustomEvent("convite:aberto"));
      window.scrollTo(0, 0);
      var titulo = document.querySelector("[data-focus-after-open]");
      if (titulo) titulo.focus({ preventScroll: true });
    }, duracao);
  }
  if (opener) {
    opener.addEventListener("click", abrir);
    opener.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrir();
      }
    });
  } else {
    body.classList.add("is-open");
  }
  // Atalho para revisão: ?aberto abre direto, sem animação
  if (/[?&]aberto\b/.test(location.search)) {
    aberto = true;
    body.classList.add("is-open", "revisao");
    setTimeout(function () {
      document.dispatchEvent(new CustomEvent("convite:aberto"));
    }, 0);
  }

  // Contagem regressiva
  var contagem = document.querySelector("[data-countdown]");
  if (contagem) {
    var alvoData = new Date(C.dataHora).getTime();
    var unidades = {
      d: contagem.querySelector('[data-unit="d"]'),
      h: contagem.querySelector('[data-unit="h"]'),
      m: contagem.querySelector('[data-unit="m"]'),
    };
    var tick = function () {
      var resta = Math.max(0, alvoData - Date.now());
      var d = Math.floor(resta / 86400000);
      var h = Math.floor((resta % 86400000) / 3600000);
      var m = Math.floor((resta % 3600000) / 60000);
      if (unidades.d) unidades.d.textContent = d;
      if (unidades.h) unidades.h.textContent = String(h).padStart(2, "0");
      if (unidades.m) unidades.m.textContent = String(m).padStart(2, "0");
      if (resta === 0) contagem.classList.add("is-today");
    };
    tick();
    setInterval(tick, 30000);
  }

  // Pix
  var codigoPix = "";
  var chave = (C.pix && C.pix.chave || "").trim();
  var caixaQR = document.querySelector("[data-pix-qr]");
  if (chave && window.Pix && window.qrcode) {
    codigoPix = window.Pix.gerarPayload({ chave: chave, nome: C.pix.nomeRecebedor, cidade: C.pix.cidade });
    var qr = window.qrcode(0, "M");
    qr.addData(codigoPix);
    qr.make();
    var n = qr.getModuleCount();
    // Margem branca em módulos dentro do desenho. A página pode reduzir com data-margem quando a moldura já faz esse respiro.
    var margem = caixaQR && caixaQR.hasAttribute("data-margem") ? Number(caixaQR.getAttribute("data-margem")) || 0 : 4;
    var d = "";
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (qr.isDark(r, c)) d += "M" + (c + margem) + " " + (r + margem) + "h1v1h-1z";
      }
    }
    var tamanho = n + margem * 2;
    if (caixaQR) {
      caixaQR.innerHTML =
        '<svg viewBox="0 0 ' + tamanho + " " + tamanho + '" role="img" aria-label="QR code do Pix" shape-rendering="crispEdges">' +
        '<rect width="100%" height="100%" fill="#fff"/><path fill="#1d2f52" d="' + d + '"/></svg>';
    }
  } else {
    body.classList.add("pix-pendente");
    if (caixaQR) caixaQR.innerHTML = '<p class="pix-aviso">O QR code aparece aqui assim que a chave Pix for informada.</p>';
  }
  document.querySelectorAll("[data-pix-chave]").forEach(function (el) {
    el.textContent = chave || "a definir";
  });

  // Copiar
  var toast = document.querySelector("[data-toast]");
  var toastTimer;
  function avisar(texto) {
    if (!toast) return;
    toast.textContent = texto;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }
  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto);
    return new Promise(function (ok, falha) {
      var t = document.createElement("textarea");
      t.value = texto;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      try {
        document.execCommand("copy") ? ok() : falha();
      } catch (e) {
        falha(e);
      }
      document.body.removeChild(t);
    });
  }
  document.querySelectorAll("[data-copy]").forEach(function (botao) {
    botao.addEventListener("click", function () {
      var tipo = botao.getAttribute("data-copy");
      var texto = tipo === "chave" ? chave : codigoPix;
      if (!texto) {
        avisar("A chave Pix ainda não foi informada");
        return;
      }
      copiar(texto).then(
        function () {
          avisar(tipo === "chave" ? "Chave Pix copiada" : "Código Pix copiado. Cole no app do seu banco.");
        },
        function () {
          avisar("Não foi possível copiar. Selecione o texto e copie manualmente.");
        }
      );
    });
  });
})();
