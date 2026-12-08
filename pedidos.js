(function () {
    // ===== CONFIGURAÇÃO =====
    var CHAVE_SESSAO   = 'sessaoEstilo';
    var CHAVE_PEDIDOS  = 'pedidosEstilo';
    var CHAVE_CARRINHO = 'estilo-fashion-carrinho';
    var PAGINA_LOGIN    = 'login.html';
    var PAGINA_ATUAL    = 'pedidos.html';
    var PAGINA_CARRINHO = 'carrinho.html';
    var PAGINA_PRODUTOS = 'produtos.html';
    var LIMITE_POR_ITEM = 5;
  
    var ETAPAS = ['Pedido recebido', 'Pagamento aprovado', 'Em transporte', 'Entregue'];
  
    var ICONE_CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var ICONE_CAMINHAO = '<svg viewBox="0 0 24 24"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>';
  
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
      return (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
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
    function fmtDataLonga(d) {
      return d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
    }
  
    // ===== PRECISA ESTAR LOGADA =====
    var sessao = lerLS(CHAVE_SESSAO, null);
    if (!sessao || !sessao.email) {
      try { sessionStorage.setItem('voltarEstilo', PAGINA_ATUAL); } catch (e) {}
      location.replace(PAGINA_LOGIN);
      return;
    }
  
    // contador da sacola
    var carrinhoAtual = lerLS(CHAVE_CARRINHO, []);
    var totalSacola = Array.isArray(carrinhoAtual)
      ? carrinhoAtual.reduce(function (s, i) { return s + (i.qtd || 0); }, 0)
      : 0;
    var cont = $('contador');
    if (cont) { cont.textContent = totalSacola; cont.hidden = totalSacola === 0; }
  
    // ===== DADOS =====
    var filtro = 'todos';
    var lista = $('lista-pedidos');
  
    function meusPedidos() {
      var todos = lerLS(CHAVE_PEDIDOS, []);
      if (!Array.isArray(todos)) return [];
      return todos
        .filter(function (p) { return p.email === sessao.email; })
        .sort(function (a, b) { return new Date(b.data) - new Date(a.data); });
    }
  
    // Etapa do pedido (1 a 4). Sem sistema de entrega real, ela é estimada
    // pelo tempo desde a compra: menos de 1 dia = pagamento aprovado,
    // até o prazo mínimo do envio = em transporte, depois disso = entregue.
    function etapaDoPedido(p) {
      var dias = (Date.now() - new Date(p.data).getTime()) / 86400000;
      var min = (p.envio && p.envio.min) || 3;
      if (dias < 1) return 2;
      if (dias < min) return 3;
      return 4;
    }
  
    // ===== CARTÃO DE UM PEDIDO =====
    function cartao(p) {
      var etapa = etapaDoPedido(p);
      var entregue = etapa === 4;
      var data = new Date(p.data);
      var min = (p.envio && p.envio.min) || 3;
      var max = (p.envio && p.envio.max) || 5;
      var chegaDe = somarDiasUteis(data, min);
      var chegaAte = somarDiasUteis(data, max);
  
      var chip = entregue
        ? '<span class="chip chip-ok">Entregue em ' + fmtData(chegaDe) + '</span>'
        : '<span class="chip chip-andamento">' + ETAPAS[etapa - 1] + '</span>';
  
      var linhaDoTempo = '';
      if (!entregue) {
        linhaDoTempo = '<ol class="etapas">' + ETAPAS.map(function (nome, i) {
          var n = i + 1;
          var classe = n < etapa ? 'feito' : (n === etapa ? 'atual' : '');
          var icone = n < etapa ? ICONE_CHECK : (n === etapa ? ICONE_CAMINHAO : '');
          return '<li class="etapa ' + classe + '">' +
            '<span class="etapa-bola">' + icone + '</span>' +
            '<span class="etapa-nome">' + nome + '</span>' +
          '</li>';
        }).join('') + '</ol>' +
        '<p class="previsao">Chega entre ' + fmtData(chegaDe) + ' e ' + fmtData(chegaAte) + '</p>';
      }
  
      var itens = (p.itens || []).map(function (i) {
        var meta = [];
        if (i.tamanho) meta.push('Tamanho ' + esc(i.tamanho));
        if (i.cor) meta.push(esc(i.cor));
        meta.push('Qtd ' + (i.qtd || 0));
        return '<div class="pedido-item">' +
          '<div>' +
            '<p class="item-nome">' + esc(i.nome) + '</p>' +
            '<p class="item-meta">' + meta.join(' · ') + '</p>' +
          '</div>' +
          '<span class="item-preco">' + dinheiro((i.preco || 0) * (i.qtd || 0)) + '</span>' +
        '</div>';
      }).join('');
  
      var e = p.endereco || {};
      var enderecoTxt = e.rua
        ? esc(e.rua) + ', ' + esc(e.numero) + (e.complemento ? ' - ' + esc(e.complemento) : '') +
          '<br>' + esc(e.bairro) + ' · ' + esc(e.cidade) + '/' + esc(e.estado) + '<br>CEP ' + esc(e.cep)
        : 'Endereço não informado';
  
      var detalhes =
        '<div class="detalhes" id="det-' + p.id + '" hidden>' +
          '<p><strong>Entrega em</strong><br>' + enderecoTxt + '</p>' +
          '<p><strong>Envio</strong><br>' + esc(p.envio ? p.envio.nome : '') + '</p>' +
          '<div class="linha"><span>Subtotal</span><span>' + dinheiro(p.subtotal) + '</span></div>' +
          (p.desconto > 0 ? '<div class="linha"><span>Desconto Pix (5%)</span><span>− ' + dinheiro(p.desconto) + '</span></div>' : '') +
          '<div class="linha"><span>Frete</span><span>' + (p.frete === 0 ? 'Grátis' : dinheiro(p.frete)) + '</span></div>' +
        '</div>';
  
      return '<article class="pedido">' +
        '<div class="pedido-topo">' +
          '<div>' +
            '<p class="pedido-numero">Pedido #' + p.id + '</p>' +
            '<p class="pedido-data">Feito em ' + fmtDataLonga(data) + '</p>' +
          '</div>' + chip +
        '</div>' +
        linhaDoTempo +
        '<div class="pedido-itens">' + itens + '</div>' +
        detalhes +
        '<div class="pedido-rodape">' +
          '<div>' +
            '<p class="pedido-pagto">' + esc(p.pagamentoNome) + ' · ' + (p.frete === 0 ? 'frete grátis' : 'frete ' + dinheiro(p.frete)) + '</p>' +
            '<p class="pedido-total">Total ' + dinheiro(p.total) + '</p>' +
          '</div>' +
          '<div class="pedido-botoes">' +
            '<button type="button" class="btn-claro" data-acao="detalhes" data-id="' + p.id + '">Ver detalhes</button>' +
            '<button type="button" class="btn-escuro" data-acao="repetir" data-id="' + p.id + '">Comprar de novo</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }
  
    // ===== TELA =====
    function render() {
      var todos = meusPedidos();
  
      if (todos.length === 0) {
        lista.innerHTML =
          '<div class="pedidos-vazio">' +
            '<h2>Você ainda não fez nenhum pedido</h2>' +
            '<p>Quando você finalizar uma compra, ela aparece aqui com o acompanhamento da entrega.</p>' +
            '<a class="btn-escuro" href="' + PAGINA_PRODUTOS + '">Ver produtos</a>' +
          '</div>';
        return;
      }
  
      var visiveis = todos.filter(function (p) {
        var etapa = etapaDoPedido(p);
        if (filtro === 'andamento') return etapa < 4;
        if (filtro === 'entregues') return etapa === 4;
        return true;
      });
  
      if (visiveis.length === 0) {
        lista.innerHTML = '<p class="pedidos-vazio-filtro">Nenhum pedido nesta categoria.</p>';
        return;
      }
  
      lista.innerHTML = visiveis.map(cartao).join('');
    }
  
    // ===== COMPRAR DE NOVO: coloca os itens do pedido no carrinho =====
    function comprarDeNovo(id) {
      var pedido = meusPedidos().filter(function (p) { return String(p.id) === String(id); })[0];
      if (!pedido) return;
  
      var carrinho = lerLS(CHAVE_CARRINHO, []);
      if (!Array.isArray(carrinho)) carrinho = [];
  
      (pedido.itens || []).forEach(function (item) {
        var chave = item.chave || String(item.id);
        var existente = carrinho.filter(function (c) { return (c.chave || String(c.id)) === chave; })[0];
  
        if (existente) {
          existente.qtd = Math.min(LIMITE_POR_ITEM, (existente.qtd || 0) + (item.qtd || 1));
        } else {
          carrinho.push({
            id: item.id,
            chave: chave,
            nome: item.nome,
            descricao: item.descricao || '',
            preco: item.preco,
            imagem: item.imagem || '',
            tamanho: item.tamanho || '',
            cor: item.cor || '',
            corHex: item.corHex || '',
            qtd: Math.min(LIMITE_POR_ITEM, item.qtd || 1)
          });
        }
      });
  
      gravarLS(CHAVE_CARRINHO, carrinho);
      location.href = PAGINA_CARRINHO;
    }
  
    // ===== EVENTOS =====
    $('filtros').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      filtro = b.dataset.filtro;
      this.querySelectorAll('button').forEach(function (x) {
        x.classList.toggle('ativo', x === b);
      });
      render();
    });
  
    lista.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
  
      if (b.dataset.acao === 'detalhes') {
        var det = $('det-' + b.dataset.id);
        if (!det) return;
        det.hidden = !det.hidden;
        b.textContent = det.hidden ? 'Ver detalhes' : 'Ocultar detalhes';
      }
  
      if (b.dataset.acao === 'repetir') comprarDeNovo(b.dataset.id);
    });
  
    render();
  })();