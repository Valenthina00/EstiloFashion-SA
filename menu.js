(function () {
  // ===== CONFIGURAÇÃO (edite à vontade) =====

  // onde o botão aparece: ao lado do logo da página.
  // .titulo = páginas inicio/produtos/vestidos, .cab-logo = página do produto
  var LOGO_SELETORES = '.titulo, .cab-logo';

  // seções, textos e para onde cada botão leva
  var SECOES = [
    { titulo: 'Ofertas', icone: 'etiqueta', itens: [
      { texto: 'Promoções',     icone: 'promocao', href: 'promocoes.html' },
      { texto: 'Mais Vendidos', icone: 'estrela',  href: 'maisvendidos.html' },
      { texto: 'Frete Grátis',  icone: 'presente', href: 'fretegratis.html' }
    ]},
    { titulo: 'Pedidos', icone: 'sacola', itens: [
<<<<<<< HEAD
      { texto: 'Meus Pedidos',        icone: 'pedidos', href: 'login.html' },
      { texto: 'Meus Favoritos',      icone: 'coracao', href: 'login.html' },
      { texto: 'Endereços',           icone: 'local',   href: 'login.html' },
      { texto: 'Suporte',             icone: 'suporte', href: 'suporte.html' },
=======
      { texto: 'Meus Pedidos',        icone: 'pedidos', href: 'pedidos.html' },
      { texto: 'Meus Favoritos',      icone: 'coracao', href: 'favoritos.html' },
      { texto: 'Endereços',           icone: 'local',   href: 'enderecos.html' },
<<<<<<< HEAD
      { texto: 'Suporte',             icone: 'suporte', href: 'suporte.html' },
=======
      { texto: 'Suporte',             icone: 'suporte', href: 'contato.html' },
>>>>>>> c79ffe5123079cf199fee2f58ac84dbf6695a786
>>>>>>> 84741ccdf48939b68a8d5aba8f6e1aca09da465a
      { texto: 'Trocas e Devoluções', icone: 'trocas',  href: 'contato.html' }
    ]}
  ];

  // ===== ÍCONES =====
  var ICONES = {
    menu:     '<path d="M4 7h16M4 12h16M4 17h16"/>',
    etiqueta: '<path d="M3 3h8l9.6 9.6a2 2 0 0 1 0 2.8l-5.2 5.2a2 2 0 0 1-2.8 0L3 11V3Z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    promocao: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.2"/><circle cx="17" cy="17" r="2.2"/>',
    estrela:  '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
    presente: '<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12"/><path d="M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z"/>',
    sacola:   '<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    pedidos:  '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h6"/>',
    coracao:  '<path d="M12 20s-7-4.4-9-9.2C1.8 7.6 3.6 5 6.5 5c1.9 0 3.4 1 5.5 3.1C14.1 6 15.6 5 17.5 5c2.9 0 4.7 2.6 3.5 5.8C19 15.6 12 20 12 20Z"/>',
    local:    '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    suporte:  '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/>',
    trocas:   '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20v-4h-4"/>',
    seta:     '<path d="m9 6 6 6-6 6"/>'
  };

  function svg(nome, classe) {
    return '<svg' + (classe ? ' class="' + classe + '"' : '') + ' viewBox="0 0 24 24" aria-hidden="true">' + ICONES[nome] + '</svg>';
  }

  // ===== MONTA O MENU =====
  function montar() {
    if (document.querySelector('.mn-wrap')) return; // evita duplicar

    var painelHTML = SECOES.map(function (s) {
      return '<div class="mn-secao">' +
        '<div class="mn-secao-titulo">' + svg(s.icone) + '<span>' + s.titulo + '</span></div>' +
        s.itens.map(function (i) {
          return '<a class="mn-item" href="' + i.href + '">' + svg(i.icone) + '<span>' + i.texto + '</span>' + svg('seta', 'mn-seta') + '</a>';
        }).join('') +
      '</div>';
    }).join('');

    var wrap = document.createElement('div');
    wrap.className = 'mn-wrap';
    wrap.innerHTML =
      '<button type="button" class="mn-botao" aria-label="Abrir menu" aria-expanded="false" aria-controls="mn-painel">' + svg('menu') + '</button>' +
      '<nav class="mn-painel" id="mn-painel" aria-label="Menu de ofertas e pedidos" hidden>' + painelHTML + '</nav>';

    var logo = document.querySelector(LOGO_SELETORES);

    if (logo && logo.classList.contains('titulo')) {
      // logo em bloco: o botão entra dentro dele, ao lado do texto
      var texto = document.createElement('div');
      while (logo.firstChild) texto.appendChild(logo.firstChild);
      logo.classList.add('mn-com-menu');
      logo.appendChild(wrap);
      logo.appendChild(texto);
    } else if (logo) {
      // logo em link: botão e logo ficam lado a lado em um grupo
      var grupo = document.createElement('div');
      grupo.className = 'mn-grupo';
      logo.parentNode.insertBefore(grupo, logo);
      grupo.appendChild(wrap);
      grupo.appendChild(logo);
    } else {
      // página sem logo conhecido: botão no canto do cabeçalho
      var header = document.querySelector('header');
      if (!header) return;
      header.style.position = 'relative';
      wrap.classList.add('mn-flutuante');
      header.insertBefore(wrap, header.firstChild);
    }

    // ===== ABRIR E FECHAR =====
    var botao = wrap.querySelector('.mn-botao');
    var painel = wrap.querySelector('.mn-painel');

    function alternar(abrir) {
      painel.hidden = !abrir;
      botao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    }

    botao.addEventListener('click', function (e) {
      e.stopPropagation();
      alternar(painel.hidden);
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) alternar(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') alternar(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', montar);
  } else {
    montar();
  }
})();