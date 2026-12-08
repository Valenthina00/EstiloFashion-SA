(function () {
  var CHAVE_SESSAO   = 'sessaoEstilo';
  var CHAVE_CARRINHO = 'estilo-fashion-carrinho';
  var CHAVE_CONTAS   = 'carrinhosContasEstilo'; // carrinho guardado de cada conta
  var CHAVE_MARCA    = 'estiloLogadoAntes';     // e-mail de quem estava logada
  var LIMITE_POR_ITEM = 5;

  var ls = window.localStorage;
  var gravarOriginal = Storage.prototype.setItem;
  var removerOriginal = Storage.prototype.removeItem;

  // ---------- auxiliares ----------
  function ler(chave, padrao) {
    try {
      var v = JSON.parse(ls.getItem(chave));
      return v == null ? padrao : v;
    } catch (e) { return padrao; }
  }
  function gravar(chave, valor) {
    try { gravarOriginal.call(ls, chave, JSON.stringify(valor)); } catch (e) {}
  }
  function emailLogada() {
    var s = ler(CHAVE_SESSAO, null);
    return s && s.email ? s.email : null;
  }
  function chaveDe(i) { return i.chave || String(i.id); }

  // ---------- carrinho guardado por conta ----------
  function guardarDaConta(email) {
    var itens = ler(CHAVE_CARRINHO, []);
    var contas = ler(CHAVE_CONTAS, {});
    if (!contas || typeof contas !== 'object') contas = {};
    contas[email] = Array.isArray(itens) ? itens : [];
    gravar(CHAVE_CONTAS, contas);
  }

  // junta o carrinho guardado da conta com o que já está na sacola
  function restaurarDaConta(email) {
    var contas = ler(CHAVE_CONTAS, {});
    var salvos = contas && Array.isArray(contas[email]) ? contas[email] : [];
    if (!salvos.length) return false;

    var atuais = ler(CHAVE_CARRINHO, []);
    if (!Array.isArray(atuais)) atuais = [];

    var juntos = salvos.map(function (i) { return Object.assign({}, i); });
    atuais.forEach(function (novo) {
      var igual = juntos.filter(function (i) { return chaveDe(i) === chaveDe(novo); })[0];
      if (igual) igual.qtd = Math.min(LIMITE_POR_ITEM, (igual.qtd || 0) + (novo.qtd || 0));
      else juntos.push(novo);
    });

    gravar(CHAVE_CARRINHO, juntos);
    return true;
  }

  // ---------- tela ----------
  function atualizarContador() {
    var c = document.getElementById('contador');
    if (!c) return;
    var itens = ler(CHAVE_CARRINHO, []);
    var total = Array.isArray(itens)
      ? itens.reduce(function (s, i) { return s + (i.qtd || 0); }, 0) : 0;
    c.textContent = total;
    c.hidden = total === 0;
  }

  // faz as páginas que já carregaram o carrinho relerem os itens
  function avisarPagina() {
    try {
      window.dispatchEvent(new StorageEvent('storage', { key: CHAVE_CARRINHO }));
    } catch (e) {}
    atualizarContador();
  }

  // ---------- logout: esvazia só a sacola (o da conta fica guardado) ----------
  function esvaziarSacola() {
    try {
      if (window.Carrinho && typeof window.Carrinho.esvaziar === 'function') {
        window.Carrinho.esvaziar();
      } else {
        removerOriginal.call(ls, CHAVE_CARRINHO);
      }
    } catch (e) {}
    atualizarContador();
  }

  function aoDeslogar() {
    removerOriginal.call(ls, CHAVE_MARCA);
    esvaziarSacola();
  }

  function aoLogar(email) {
    if (ls.getItem(CHAVE_MARCA) === email) return;   // já tratada
    gravarOriginal.call(ls, CHAVE_MARCA, email);
    restaurarDaConta(email);
    guardarDaConta(email);
    avisarPagina();
  }

  // ---------- vigia o armazenamento ----------
  Storage.prototype.removeItem = function (chave) {
    var resultado = removerOriginal.apply(this, arguments);
    if (this === ls && chave === CHAVE_SESSAO) aoDeslogar();
    return resultado;
  };

  Storage.prototype.setItem = function (chave, valor) {
    var resultado = gravarOriginal.apply(this, arguments);
    if (this !== ls) return resultado;

    if (chave === CHAVE_SESSAO) {
      var email = emailLogada();
      if (email) aoLogar(email); else aoDeslogar();
    }

    // enquanto está logada, cada mudança no carrinho é guardada na conta
    if (chave === CHAVE_CARRINHO) {
      var logada = emailLogada();
      if (logada) guardarDaConta(logada);
    }
    return resultado;
  };

  // logout ou login em outra aba
  window.addEventListener('storage', function (e) {
    if (e.key !== CHAVE_SESSAO) return;
    var email = emailLogada();
    if (email) aoLogar(email); else aoDeslogar();
  });

  // ---------- ao abrir a página ----------
  try {
    var logada = emailLogada();
    var marca = ls.getItem(CHAVE_MARCA);

    if (logada) {
      if (marca !== logada) {
        gravarOriginal.call(ls, CHAVE_MARCA, logada);
        restaurarDaConta(logada);   // primeira página depois de entrar
      }
      guardarDaConta(logada);
    } else if (marca) {
      aoDeslogar();                 // estava logada e agora não está
    }
  } catch (e) {}
})();