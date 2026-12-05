(function () {
  // ===== TABELAS DE MEDIDAS POR TIPO DE PEÇA (edite à vontade) =====
  var TABELAS = {
    roupa: {
      colunas: ['Busto', 'Cintura', 'Quadril'],
      linhas: {
        'PP': ['80–84', '62–66', '88–92'],
        'P':  ['85–89', '67–71', '93–97'],
        'M':  ['90–94', '72–76', '98–102'],
        'G':  ['95–99', '77–81', '103–107'],
        'GG': ['100–104', '82–86', '108–112'],
        'G3': ['105–109', '87–91', '113–117']
      }
    },
    vestido: {
      colunas: ['Busto', 'Cintura', 'Quadril', 'Comprimento'],
      linhas: {
        'PP': ['80–84', '62–66', '88–92', '104'],
        'P':  ['85–89', '67–71', '93–97', '105'],
        'M':  ['90–94', '72–76', '98–102', '106'],
        'G':  ['95–99', '77–81', '103–107', '107'],
        'GG': ['100–104', '82–86', '108–112', '108'],
        'G3': ['105–109', '87–91', '113–117', '109']
      }
    },
    casaco: {
      colunas: ['Busto', 'Ombro', 'Manga'],
      linhas: {
        'PP': ['80–84', '37', '59'],
        'P':  ['85–89', '38', '60'],
        'M':  ['90–94', '39', '61'],
        'G':  ['95–99', '40', '62'],
        'GG': ['100–104', '41', '63'],
        'G3': ['105–109', '42', '64']
      }
    },
    calca: {
      colunas: ['Cintura', 'Quadril', 'Comprimento'],
      linhas: {
        '36': ['66–70', '92–96', '100'],
        '38': ['70–74', '96–100', '101'],
        '40': ['74–78', '100–104', '102'],
        '42': ['78–82', '104–108', '103'],
        '44': ['82–86', '108–112', '104'],
        '46': ['86–90', '112–116', '105'],
        '48': ['90–94', '116–120', '106']
      }
    },
    calcado: {
      colunas: ['Comprimento do pé'],
      linhas: {
        '34': ['22,1'],
        '35': ['22,8'],
        '36': ['23,5'],
        '37': ['24,2'],
        '38': ['24,8'],
        '39': ['25,5'],
        '40': ['26,2']
      }
    }
  };

  // ===== DADOS DOS PRODUTOS (edite à vontade) =====
  // tabela: qual tabela de medidas o guia usa (roupa, vestido, casaco, calca, calcado)
  // os descontos ficam em promo-preco.js
  var CATALOGO = {
    'blusa-serena': {
      nome: 'Blusa Serena', preco: 129.90, categoria: 'Blusas',
      descricao: 'Blusa delicada de mangas longas e textura sutil, feita para combinações descomplicadas.',
      tamanhos: ['PP', 'P', 'M', 'G', 'GG'], guia: true, tabela: 'roupa',
      cores: [{ nome: 'Baunilha', hex: '#e8dfcb' }, { nome: 'Rosé', hex: '#b88480' }],
      img: 'https://s.uniquechic.com.br/product/2026/09/tbl67-e50-10-2000x3000-1809192909.jpg?format=webp'
    },
    'conjunto-horizonte': {
      nome: 'Conjunto Horizonte', preco: 329.90, categoria: 'Conjuntos',
      descricao: 'Conjunto de duas peças com caimento fluido, pensado para ser usado junto ou separado.',
      tamanhos: ['P', 'M', 'G', 'GG'], guia: true, tabela: 'roupa',
      cores: [{ nome: 'Areia', hex: '#d9c7ad' }, { nome: 'Grafite', hex: '#5a5c58' }],
      img: 'https://secretocloset.com.br/cdn/shop/files/41_1f898c8a-1b8b-4370-9b6c-6dac929ad006.png?v=1793145317&width=1200'
    },
    'calca-alba': {
      nome: 'Calça Alba', preco: 199.90, categoria: 'Calças',
      descricao: 'Calça pantalona de cintura alta, com perna ampla e caimento confortável para o dia todo.',
      tamanhos: ['36', '38', '40', '42', '44', '46', '48'], guia: true, tabela: 'calca',
      cores: [{ nome: 'Jeans claro', hex: '#9db4cc' }, { nome: 'Jeans escuro', hex: '#35465c' }],
      img: 'https://static.stealthelook.com.br/wp-content/uploads/2025/03/modelos-de-calca-jeans-tendencia-pantalona-20250311134100.jpg'
    },
    'camisa-brisa': {
      nome: 'Camisa Brisa', preco: 159.90, categoria: 'Camisas',
      descricao: 'Camisa clássica de tecido leve e corte reto, daquelas que combinam com tudo.',
      tamanhos: ['PP', 'P', 'M', 'G', 'GG', 'G3'], guia: true, tabela: 'roupa',
      cores: [{ nome: 'Branco', hex: '#f4f2ee' }, { nome: 'Azul névoa', hex: '#b9c8d6' }],
      img: 'https://principessa.cdn.magazord.com.br/img/2023/07/blog/67585/camisas-brancas-tradicionais-e-eternas.jpg?ims=459x611'
    },
    'vestido-lumiere': {
      nome: 'Vestido Lumiére', preco: 239.90, categoria: 'Vestidos',
      descricao: 'Vestido midi elegante em tecido de toque acetinado, com mangas em caimento suave.',
      tamanhos: ['PP', 'P', 'M', 'G', 'GG', 'G3'], guia: true, tabela: 'vestido',
      cores: [{ nome: 'Azul Celeste', hex: '#87ceeb' }, { nome: 'Verde Lima', hex: '#32cd32' }],
      img: 'https://images.tcdn.com.br/img/img_prod/690699/vestido_eloisa_um_modelo_elegante_midi_confeccionado_com_tecido_de_toque_seda_e_as_mangas_no_musseli_13655_1_c4316576951d33e872fb9879be362c3d.jpg'
    },
    'conjunto-essencia': {
      nome: 'Conjunto Essência', preco: 349.90, categoria: 'Conjuntos',
      descricao: 'Conjunto sofisticado com modelagem estruturada, ideal do trabalho ao jantar.',
      tamanhos: ['P', 'M', 'G', 'GG', 'G3'], guia: true, tabela: 'roupa',
      cores: [{ nome: 'Off white', hex: '#ece6da' }, { nome: 'Preto', hex: '#2b2d2a' }],
      img: 'https://cherrymodas.com/cdn/shop/files/177510668738e747457f78502bb5cf7f4a569dbd1a_thumbnail.webp?v=1792522425&width=832'
    },
    'casaco-aurora': {
      nome: 'Casaco Aurora', preco: 289.90, categoria: 'Casacos',
      descricao: 'Casaco de corte alongado, com toque macio e acabamento cuidadoso para os dias mais frios.',
      tamanhos: ['P', 'M', 'G', 'GG'], guia: true, tabela: 'casaco',
      cores: [{ nome: 'Caramelo', hex: '#b58a5c' }, { nome: 'Cinza mescla', hex: '#a7a7a3' }],
      img: 'https://tatamartello.cdn.magazord.com.br/img/2025/06/blog/25525/mulher-usando-um-casaco-feminino.jpeg'
    },
    'sandalia-nuvem': {
      nome: 'Sandália Nuvem', preco: 189.90, categoria: 'Acessórios',
      descricao: 'Sandália leve com palmilha macia, para caminhar o dia inteiro com conforto.',
      tamanhos: ['34', '35', '36', '37', '38', '39', '40'], guia: true, tabela: 'calcado',
      cores: [{ nome: 'Nude', hex: '#d8bfa6' }, { nome: 'Preto', hex: '#2b2d2a' }],
      img: 'https://lorenarodovalho.com.br/wp-content/uploads/2025/02/bf2bf493-464e-4f3b-be22-dc5024549787.jpg'
    }
  };

  // mesma chave usada pelo carrinho.html, scriptcarrinho.js e carrinho-global.js
  var CHAVE_CARRINHO = 'estilo-fashion-carrinho';
  var CHAVE_FAVORITOS = 'favoritos';
  var MAX_ITENS = 5; // limite de unidades na sacola

  // ===== AUXILIARES =====
  function lerLS(chave) {
    try { return JSON.parse(localStorage.getItem(chave)) || []; } catch (e) { return []; }
  }
  function gravarLS(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
  }
  function dinheiro(v) {
    return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }
  function totalNoCarrinho() {
    return lerLS(CHAVE_CARRINHO).reduce(function (s, i) { return s + (i.qtd || 0); }, 0);
  }
  function atualizarContador() {
    var el = document.getElementById('contador');
    if (!el) return;
    var total = totalNoCarrinho();
    el.textContent = total;
    el.hidden = total === 0;
  }
  function aviso(texto) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = texto;
    t.classList.add('visivel');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('visivel'); }, 2400);
  }

  // ===== PRODUTO DA URL (sem ?id= abre a Blusa Serena) =====
  var id = new URLSearchParams(location.search).get('id') || 'blusa-serena';
  var p = CATALOGO[id];
  var caixa = document.getElementById('detalhe');

  atualizarContador();

  if (!p) {
    caixa.innerHTML = '<p class="nao-encontrado">Produto não encontrado. <a href="indexprodutos.html">Ver todos os produtos</a></p>';
    return;
  }

  document.title = p.nome + ' | Estilo Fashion';

  // NOVO: preço com desconto, se o produto estiver em promoção (lista em promo-preco.js)
  var pct = typeof promoDe === 'function' ? promoDe(id) : 0;
  var precoFinal = typeof precoComPromo === 'function' ? precoComPromo(p.preco, id) : p.preco;

  var precoHTML = pct
    ? '<s class="preco-antigo">' + dinheiro(p.preco) + '</s>' +
      '<span class="preco-promo">' + dinheiro(precoFinal) + '</span>' +
      '<span class="selo-promo">-' + pct + '%</span>'
    : dinheiro(p.preco);

  var estado = { tamanho: p.tamanhos[0], cor: 0, qtd: 1 };
  var salvo = lerLS(CHAVE_FAVORITOS).indexOf(id) !== -1;

  var iconeSacola = '<svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
  var iconeCoracao = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-9.2C1.8 7.6 3.6 5 6.5 5c1.9 0 3.4 1 5.5 3.1C14.1 6 15.6 5 17.5 5c2.9 0 4.7 2.6 3.5 5.8C19 15.6 12 20 12 20Z"/></svg>';

  var tamanhosHTML = p.tamanhos.map(function (t, i) {
    return '<button type="button" class="tamanho' + (i === 0 ? ' ativo' : '') + '" data-tamanho="' + t + '">' + t + '</button>';
  }).join('');

  var coresHTML = p.cores.map(function (c, i) {
    return '<button type="button" class="cor' + (i === 0 ? ' ativo' : '') + '" data-cor="' + i + '" style="background:' + c.hex + '" aria-label="' + c.nome + '"></button>';
  }).join('');

  caixa.innerHTML =
    '<div class="detalhe-foto"><img src="' + p.img + '" alt="' + p.nome + '"></div>' +
    '<div class="detalhe-info">' +
      '<p class="detalhe-categoria">' + p.categoria + '</p>' +
      '<h1 class="detalhe-nome">' + p.nome + '</h1>' +
      '<p class="detalhe-preco">' + precoHTML + '</p>' +
      '<p class="detalhe-descricao">' + p.descricao + '</p>' +

      '<div class="bloco">' +
        '<div class="bloco-topo">' +
          '<p class="rotulo">Tamanho</p>' +
          (p.guia ? '<button type="button" class="link-guia" id="abrir-guia">Guia de medidas</button>' : '') +
        '</div>' +
        '<div class="tamanhos" id="tamanhos">' + tamanhosHTML + '</div>' +
      '</div>' +

      '<div class="bloco">' +
        '<div class="bloco-topo"><p class="rotulo">Cor: <span id="nome-cor">' + p.cores[0].nome + '</span></p></div>' +
        '<div class="cores" id="cores">' + coresHTML + '</div>' +
      '</div>' +

      '<div class="bloco">' +
        '<div class="bloco-quantidade">' +
          '<p class="rotulo">Quantidade</p>' +
          '<div class="quantidade-controle">' +
            '<button type="button" id="menos" aria-label="Diminuir quantidade">−</button>' +
            '<output id="qtd">1</output>' +
            '<button type="button" id="mais" aria-label="Aumentar quantidade">+</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="acoes">' +
        '<button type="button" class="btn-comprar" id="comprar">' + iconeSacola + '<span>Adicionar ao carrinho</span></button>' +
        '<button type="button" class="btn-favorito' + (salvo ? ' salvo' : '') + '" id="favorito">' + iconeCoracao + '<span>' + (salvo ? 'Salvo nos favoritos' : 'Salvar nos favoritos') + '</span></button>' +
      '</div>' +

      '<div class="garantias">' +
        '<p>Troca fácil em até 30 dias</p>' +
        '<p>Compra 100% segura</p>' +
      '</div>' +
    '</div>';

  // ===== BOTÕES DE TAMANHO =====
  document.getElementById('tamanhos').addEventListener('click', function (e) {
    var b = e.target.closest('.tamanho');
    if (!b) return;
    estado.tamanho = b.dataset.tamanho;
    this.querySelectorAll('.tamanho').forEach(function (x) { x.classList.toggle('ativo', x === b); });
  });

  // ===== CORES =====
  document.getElementById('cores').addEventListener('click', function (e) {
    var b = e.target.closest('.cor');
    if (!b) return;
    estado.cor = Number(b.dataset.cor);
    this.querySelectorAll('.cor').forEach(function (x) { x.classList.toggle('ativo', x === b); });
    document.getElementById('nome-cor').textContent = p.cores[estado.cor].nome;
  });

  // ===== QUANTIDADE (respeita o limite da sacola) =====
  var saidaQtd = document.getElementById('qtd');

  document.getElementById('menos').addEventListener('click', function () {
    if (estado.qtd > 1) saidaQtd.textContent = --estado.qtd;
  });

  document.getElementById('mais').addEventListener('click', function () {
    var cabem = MAX_ITENS - totalNoCarrinho();
    if (estado.qtd < cabem) {
      saidaQtd.textContent = ++estado.qtd;
    } else {
      aviso(cabem <= 0
        ? 'Sua sacola já está com o limite de ' + MAX_ITENS + ' itens'
        : 'Você só pode adicionar mais ' + cabem + (cabem === 1 ? ' item' : ' itens'));
    }
  });

  // ===== ADICIONAR AO CARRINHO (máximo de 5 itens no total) =====
  var btnComprar = document.getElementById('comprar');
  btnComprar.addEventListener('click', function () {
    var cabem = MAX_ITENS - totalNoCarrinho();

    if (cabem <= 0) {
      aviso('Sua sacola já está com o limite de ' + MAX_ITENS + ' itens');
      return;
    }
    if (estado.qtd > cabem) {
      aviso('Você só pode adicionar mais ' + cabem + (cabem === 1 ? ' item' : ' itens'));
      return;
    }

    var carrinho = lerLS(CHAVE_CARRINHO);
    var cor = p.cores[estado.cor].nome;
    // cada combinação produto + tamanho + cor é uma linha do carrinho
    var chave = id + '|' + estado.tamanho + '|' + cor;
    var existente = carrinho.filter(function (i) { return i.chave === chave; })[0];

    if (existente) {
      existente.qtd += estado.qtd;
      // completa itens antigos que foram salvos sem descrição ou cor
      existente.descricao = p.descricao;
      existente.corHex = p.cores[estado.cor].hex;
      // NOVO: garante o preço promocional também em itens já existentes
      existente.preco = precoFinal;
      existente.precoOriginal = p.preco;
      existente.desconto = pct;
    } else {
      carrinho.push({
        id: id,
        chave: chave,
        nome: p.nome,
        descricao: p.descricao,
        preco: precoFinal,          // NOVO: preço com desconto (o carrinho usa este)
        precoOriginal: p.preco,     // NOVO: preço sem desconto
        desconto: pct,              // NOVO: % de desconto (0 = sem promoção)
        imagem: p.img,
        tamanho: estado.tamanho,
        cor: cor,
        corHex: p.cores[estado.cor].hex,
        qtd: estado.qtd
      });
    }
    gravarLS(CHAVE_CARRINHO, carrinho);
    atualizarContador();
    aviso(p.nome + ' (' + estado.tamanho + ') adicionado à sacola');

    // volta a quantidade para 1 depois de adicionar
    estado.qtd = 1;
    saidaQtd.textContent = 1;

    var rotulo = btnComprar.querySelector('span');
    rotulo.textContent = 'Adicionado à sacola';
    clearTimeout(btnComprar._t);
    btnComprar._t = setTimeout(function () { rotulo.textContent = 'Adicionar ao carrinho'; }, 1800);
  });

  // ===== SALVAR NOS FAVORITOS =====
  document.getElementById('favorito').addEventListener('click', function () {
    var lista = lerLS(CHAVE_FAVORITOS);
    var pos = lista.indexOf(id);
    if (pos === -1) { lista.push(id); } else { lista.splice(pos, 1); }
    gravarLS(CHAVE_FAVORITOS, lista);
    var agora = pos === -1;
    this.classList.toggle('salvo', agora);
    this.querySelector('span').textContent = agora ? 'Salvo nos favoritos' : 'Salvar nos favoritos';
    aviso(agora ? 'Salvo nos favoritos' : 'Removido dos favoritos');
  });

  // ===== GUIA DE MEDIDAS (tabela do tipo da peça, só com os tamanhos dela) =====
  var guia = document.getElementById('guia');
  var abrirGuia = document.getElementById('abrir-guia');
  if (abrirGuia) abrirGuia.addEventListener('click', function () {
    var tab = TABELAS[p.tabela] || TABELAS.roupa;

    var cabecalho = '<tr><th>' + (p.tabela === 'calcado' ? 'Numeração' : 'Tamanho') + '</th>' +
      tab.colunas.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';

    var linhas = p.tamanhos.filter(function (t) { return tab.linhas[t]; }).map(function (t) {
      return '<tr><td>' + t + '</td>' +
        tab.linhas[t].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>';
    }).join('');

    document.getElementById('guia-cabecalho').innerHTML = cabecalho;
    document.getElementById('guia-corpo').innerHTML = linhas;
    guia.showModal();
  });
  document.getElementById('guia-fechar').addEventListener('click', function () { guia.close(); });
  guia.addEventListener('click', function (e) { if (e.target === guia) guia.close(); });
})();