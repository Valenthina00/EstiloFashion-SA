(function () {
  // ===== CONFIGURAÇÃO =====
  var CHAVE_CARRINHO  = 'estilo-fashion-carrinho';
  var CHAVE_SESSAO    = 'sessaoEstilo';
  var CHAVE_CONTAS    = 'contasEstilo';
  var CHAVE_ENDERECOS = 'enderecosEstilo';
  var CHAVE_PEDIDO_BOLETO = 'pedidoBoletoEstilo'; // a mesma chave que o pagamento-boleto.js lê
  var PAGINA_LOGIN    = 'login.html';
  var PAGINA_ATUAL    = 'finalizar.html';
  var PAGINA_BOLETO   = 'boleto.html';
  var FRETE_GRATIS_ACIMA = 299;
  var DESCONTO_PIX = 0.05;

  // chave da lista de pedidos (a que a página "Meus Pedidos" lê).
  // Se o seu site já define CHAVE_PEDIDOS em outro arquivo, ela é usada; senão, 'pedidosEstilo'.
  function chavePedidos() {
    return (typeof CHAVE_PEDIDOS !== 'undefined') ? CHAVE_PEDIDOS : 'pedidosEstilo';
  }

  var OPCOES_ENVIO = [
    { id: 'economico', nome: 'Econômico', min: 6, max: 10, preco: 19.90, gratisAcima: true },
    { id: 'padrao',    nome: 'Padrão',    min: 3, max: 5,  preco: 29.90, gratisAcima: false },
    { id: 'expresso',  nome: 'Expresso',  min: 1, max: 2,  preco: 49.90, gratisAcima: false }
  ];

  var OPCOES_PAGAMENTO = [
    { id: 'pix',    nome: 'Pix',               sub: '5% de desconto no pagamento à vista' },
    { id: 'cartao', nome: 'Cartão de crédito', sub: 'Em até 3x sem juros' },
    { id: 'boleto', nome: 'Boleto bancário',   sub: 'Compensação em até 2 dias úteis' }
  ];

  // ===== AUXILIARES =====
  function $(id) { return document.getElementById(id); }

  function lerLS(chave, padrao) {
    try {
      var v = JSON.parse(localStorage.getItem(chave));
      return v == null ? padrao : v;
    } catch (e) { return padrao; }
  }
  function gravarLS(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
  }
  function dinheiro(v) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function esc(t) {
    var d = document.createElement('div');
    d.textContent = t == null ? '' : String(t);
    return d.innerHTML;
  }
  function somarDiasUteis(data, n) {
    var r = new Date(data);
    while (n > 0) {
      r.setDate(r.getDate() + 1);
      var dia = r.getDay();
      if (dia !== 0 && dia !== 6) n--;
    }
    return r;
  }
  function fmtData(d) {
    return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace(/\.$/, '');
  }
  function mostrar(id) {
    ['passo-logado', 'passo-vazio', 'passo-checkout', 'passo-sucesso'].forEach(function (x) {
      var el = $(x);
      if (el) el.hidden = x !== id;
    });
    window.scrollTo(0, 0);
  }
  function aviso(texto) {
    var t = $('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = texto;
    t.classList.add('visivel');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('visivel'); }, 2600);
  }

  // ===== DADOS =====
  var sessao = lerLS(CHAVE_SESSAO, null);
  var carrinho = lerLS(CHAVE_CARRINHO, []);
  if (!Array.isArray(carrinho)) carrinho = [];

  var totalItens = carrinho.reduce(function (s, i) { return s + (i.qtd || 0); }, 0);
  var subtotal = carrinho.reduce(function (s, i) { return s + (i.preco || 0) * (i.qtd || 0); }, 0);
  var cont = $('contador');
  if (cont) { cont.textContent = totalItens; cont.hidden = totalItens === 0; }

  var estado = { envio: 'economico', pagamento: 'pix' };
  var endereco = null;
  var editando = false;

  // ===== 1) PRECISA ESTAR LOGADA =====
  if (!sessao || !sessao.email) {
    try { sessionStorage.setItem('voltarEstilo', PAGINA_ATUAL); } catch (e) {}
    location.replace(PAGINA_LOGIN);
    return;
  }

  // ===== 2) CARRINHO VAZIO =====
  if (totalItens === 0) {
    mostrar('passo-vazio');
    return;
  }

  // ===== ENDEREÇO =====
  var CAMPOS_ENDERECO = ['cep', 'rua', 'numero', 'complemento', 'bairro', 'cidade', 'estado'];

  function enderecoCompleto(e) {
    return !!(e && e.cep && e.rua && e.numero && e.bairro && e.cidade && e.estado);
  }

  function buscarEndereco() {
    var contas = lerLS(CHAVE_CONTAS, []);
    var conta = Array.isArray(contas)
      ? contas.filter(function (c) { return c.email === sessao.email; })[0]
      : null;

    if (conta) {
      var daConta = conta.endereco || conta;
      var e = {};
      CAMPOS_ENDERECO.forEach(function (k) { e[k] = daConta[k] || ''; });
      if (!e.rua && daConta.logradouro) e.rua = daConta.logradouro;
      if (enderecoCompleto(e)) return e;
    }
    var salvos = lerLS(CHAVE_ENDERECOS, {});
    var s = salvos && salvos[sessao.email];
    return enderecoCompleto(s) ? s : null;
  }

  function salvarEndereco(e) {
    var salvos = lerLS(CHAVE_ENDERECOS, {});
    if (!salvos || typeof salvos !== 'object') salvos = {};
    salvos[sessao.email] = e;
    gravarLS(CHAVE_ENDERECOS, salvos);
  }

  function renderEndereco() {
    var box = $('endereco');

    if (endereco && !editando) {
      var linha1 = esc(endereco.rua) + ', ' + esc(endereco.numero) + (endereco.complemento ? ' - ' + esc(endereco.complemento) : '');
      var linha2 = esc(endereco.bairro) + ' · ' + esc(endereco.cidade) + '/' + esc(endereco.estado);
      box.innerHTML =
        '<p class="endereco-dados"><strong>' + esc(sessao.nome || sessao.email) + '</strong>' +
        (sessao.telefone ? ' · ' + esc(sessao.telefone) : '') + '<br>' +
        linha1 + '<br>' + linha2 + '<br>CEP ' + esc(endereco.cep) + '</p>' +
        '<button type="button" class="link-guia" id="editar-endereco">Alterar endereço</button>';
      $('editar-endereco').addEventListener('click', function () {
        editando = true;
        renderEndereco();
      });
      return;
    }

    var e = endereco || {};
    function campo(id, rotulo, extra) {
      return '<div class="campo-end' + (extra || '') + '">' +
        '<label for="end-' + id + '">' + rotulo + '</label>' +
        '<input type="text" id="end-' + id + '" value="' + esc(e[id] || '') + '">' +
      '</div>';
    }
    box.innerHTML =
      '<p class="endereco-vazio">' + (endereco ? 'Atualize os dados de entrega.' : 'Você ainda não tem endereço cadastrado. Preencha para continuar.') + '</p>' +
      '<div class="form-endereco">' +
        campo('cep', 'CEP', ' c-cep') +
        campo('rua', 'Rua', ' c-rua') +
        campo('numero', 'Número', ' c-num') +
        campo('complemento', 'Complemento', ' c-comp') +
        campo('bairro', 'Bairro', ' c-bairro') +
        campo('cidade', 'Cidade', ' c-cidade') +
        campo('estado', 'UF', ' c-uf') +
      '</div>' +
      '<p class="erro-endereco" id="erro-endereco" hidden></p>' +
      '<div class="acoes-endereco">' +
        '<button type="button" class="btn-salvar-end" id="salvar-endereco">Salvar endereço</button>' +
        (endereco ? '<button type="button" class="link-guia" id="cancelar-endereco">Cancelar</button>' : '') +
      '</div>';

    $('end-estado').maxLength = 2;
    $('end-cep').maxLength = 9;

    $('end-cep').addEventListener('input', function () {
      var n = this.value.replace(/\D/g, '').slice(0, 8);
      this.value = n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n;
    });

    $('salvar-endereco').addEventListener('click', function () {
      var novo = {};
      CAMPOS_ENDERECO.forEach(function (k) { novo[k] = $('end-' + k).value.trim(); });
      novo.estado = novo.estado.toUpperCase();

      var erro = $('erro-endereco');
      if (!enderecoCompleto(novo)) {
        erro.textContent = 'Preencha CEP, rua, número, bairro, cidade e UF.';
        erro.hidden = false;
        return;
      }
      if (novo.cep.replace(/\D/g, '').length !== 8) {
        erro.textContent = 'CEP inválido. Use 8 números.';
        erro.hidden = false;
        return;
      }
      salvarEndereco(novo);
      endereco = novo;
      editando = false;
      renderEndereco();
      aviso('Endereço salvo');
    });

    var cancelar = $('cancelar-endereco');
    if (cancelar) cancelar.addEventListener('click', function () {
      editando = false;
      renderEndereco();
    });
  }

  // ===== ENVIO, PAGAMENTO, ITENS E TOTAIS =====
  function precoFrete(op) {
    if (op.gratisAcima && subtotal >= FRETE_GRATIS_ACIMA) return 0;
    return op.preco;
  }
  function envioAtual() {
    return OPCOES_ENVIO.filter(function (o) { return o.id === estado.envio; })[0];
  }
  function pagamentoAtual() {
    return OPCOES_PAGAMENTO.filter(function (o) { return o.id === estado.pagamento; })[0];
  }

  function renderEnvio() {
    var hoje = new Date();
    $('opcoes-envio').innerHTML = OPCOES_ENVIO.map(function (o) {
      var p = precoFrete(o);
      var ativo = o.id === estado.envio;
      return '<label class="opcao' + (ativo ? ' ativo' : '') + '">' +
        '<input type="radio" name="envio" value="' + o.id + '"' + (ativo ? ' checked' : '') + '>' +
        '<div class="opcao-texto">' +
          '<p class="opcao-nome">' + o.nome + ' · ' + o.min + (o.max !== o.min ? ' a ' + o.max : '') + ' dias úteis</p>' +
          '<p class="opcao-sub">Chega entre ' + fmtData(somarDiasUteis(hoje, o.min)) + ' e ' + fmtData(somarDiasUteis(hoje, o.max)) + '</p>' +
        '</div>' +
        '<span class="opcao-preco' + (p === 0 ? ' gratis' : '') + '">' + (p === 0 ? 'Grátis' : dinheiro(p)) + '</span>' +
      '</label>';
    }).join('');
  }

  function renderPagamento() {
    $('opcoes-pagamento').innerHTML = OPCOES_PAGAMENTO.map(function (o) {
      var ativo = o.id === estado.pagamento;
      return '<label class="opcao' + (ativo ? ' ativo' : '') + '">' +
        '<input type="radio" name="pagamento" value="' + o.id + '"' + (ativo ? ' checked' : '') + '>' +
        '<div class="opcao-texto">' +
          '<p class="opcao-nome">' + o.nome + '</p>' +
          '<p class="opcao-sub">' + o.sub + '</p>' +
        '</div>' +
      '</label>';
    }).join('');
  }

  function renderItens() {
    $('lista-itens').innerHTML = carrinho.map(function (i) {
      return '<div class="item-resumo">' +
        '<img src="' + esc(i.imagem) + '" alt="' + esc(i.nome) + '">' +
        '<div class="item-info">' +
          '<p class="item-nome">' + esc(i.nome) + '</p>' +
          '<p class="item-meta">' + esc(i.tamanho) + ' · ' + esc(i.cor) + ' · Qtd ' + (i.qtd || 0) + '</p>' +
        '</div>' +
        '<span class="item-preco">' + dinheiro((i.preco || 0) * (i.qtd || 0)) + '</span>' +
      '</div>';
    }).join('');
  }

  function renderTotais() {
    var frete = precoFrete(envioAtual());
    var desconto = estado.pagamento === 'pix' ? subtotal * DESCONTO_PIX : 0;
    $('r-subtotal').textContent = dinheiro(subtotal);
    $('linha-desconto').hidden = desconto === 0;
    $('r-desconto').textContent = '− ' + dinheiro(desconto);
    $('r-frete').textContent = frete === 0 ? 'Grátis' : dinheiro(frete);
    $('r-total').textContent = dinheiro(subtotal - desconto + frete);
  }

  function iniciarCheckout() {
    endereco = buscarEndereco();
    editando = false;
    renderEndereco();
    renderEnvio();
    renderPagamento();
    renderItens();
    renderTotais();
  }

  $('opcoes-envio').addEventListener('change', function (e) {
    if (e.target.name !== 'envio') return;
    estado.envio = e.target.value;
    renderEnvio();
    renderTotais();
  });

  $('opcoes-pagamento').addEventListener('change', function (e) {
    if (e.target.name !== 'pagamento') return;
    estado.pagamento = e.target.value;
    renderPagamento();
    renderTotais();
  });

  // ===== BOLETO: salva o pedido e abre a página do boleto =====
  function irParaBoleto() {
    if (!endereco || editando) {
      aviso('Salve um endereço de entrega para continuar');
      return;
    }
    var o = envioAtual();
    var frete = precoFrete(o);

    gravarLS(CHAVE_PEDIDO_BOLETO, {
      numero: '#' + String(Date.now()).slice(-6),
      criadoEm: Date.now(),
      cliente: { nome: sessao.nome || '', email: sessao.email },
      endereco: endereco,
      itens: carrinho,
      subtotal: subtotal,
      frete: frete,
      total: subtotal + frete,
      envio: { nome: o.nome, min: o.min, max: o.max },
      pago: false
    });
    location.href = PAGINA_BOLETO;
  }

  // Roda ANTES de qualquer outro código do site: com Boleto marcado, o pedido NÃO é
  // finalizado por outro script; só abre a página do boleto.
  window.addEventListener('click', function (e) {
    var alvo = e.target.closest && e.target.closest('#confirmar');
    if (!alvo || estado.pagamento !== 'boleto') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    irParaBoleto();
  }, true);

  // ===== CONFIRMAR PEDIDO (Pix e cartão) =====
  $('confirmar').addEventListener('click', function () {
    if (estado.pagamento === 'boleto') { irParaBoleto(); return; }

    if (!endereco || editando) {
      aviso('Salve um endereço de entrega para continuar');
      return;
    }

    var o = envioAtual();
    var hoje = new Date();
    var frete = precoFrete(o);
    var desconto = estado.pagamento === 'pix' ? subtotal * DESCONTO_PIX : 0;
    var total = subtotal - desconto + frete;

    // número do pedido: continua a partir do maior que já existe
    var pedidos = lerLS(chavePedidos(), []);
    if (!Array.isArray(pedidos)) pedidos = [];
    var numero = pedidos.reduce(function (maior, p) { return Math.max(maior, p.id || 0); }, 1000) + 1;

    pedidos.push({
      id: numero,
      email: sessao.email,
      data: hoje.toISOString(),
      itens: carrinho.map(function (i) {
        return {
          id: i.id,
          chave: i.chave || String(i.id),
          nome: i.nome,
          descricao: i.descricao || '',
          preco: i.preco,
          imagem: i.imagem || '',
          tamanho: i.tamanho || '',
          cor: i.cor || '',
          corHex: i.corHex || '',
          qtd: i.qtd
        };
      }),
      endereco: endereco,
      envio: { id: o.id, nome: o.nome, min: o.min, max: o.max },
      pagamento: estado.pagamento,
      pagamentoNome: pagamentoAtual().nome,
      subtotal: subtotal,
      desconto: desconto,
      frete: frete,
      total: total
    });
    gravarLS(chavePedidos(), pedidos);

    // o pedido foi feito: esvazia a sacola
    try { localStorage.removeItem(CHAVE_CARRINHO); } catch (e) {}
    if (cont) cont.hidden = true;

    $('msg-sucesso').textContent =
      'Pedido #' + numero + ' recebido. Previsão de entrega entre ' +
      fmtData(somarDiasUteis(hoje, o.min)) + ' e ' + fmtData(somarDiasUteis(hoje, o.max)) +
      ' (envio ' + o.nome.toLowerCase() + ').';
    mostrar('passo-sucesso');
  });

  // ===== 3) LOGADA: vai direto para endereço, envio e pagamento =====
  iniciarCheckout();
  mostrar('passo-checkout');
})();