(function () {
    // ===== PROMOÇÕES (edite aqui: id do produto -> % de desconto) =====
    var PROMOCOES = {
      'conjunto-horizonte': 30,
      'blusa-serena': 20,
      'calca-alba': 25,
      'vestido-lumiere': 40
    };
  
    var REGEX_PRECO = /R\$\s*(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})/;
  
    function dinheiro(v) {
      return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
  
    // % de desconto do produto (0 = sem promoção)
    function promoDe(id) {
      return PROMOCOES[id] || 0;
    }
  
    // preço já com desconto (calculado em centavos para não errar arredondamento)
    function precoComPromo(preco, id) {
      var pct = promoDe(id);
      if (!pct) return preco;
      var centavos = Math.round(preco * 100);
      return Math.round(centavos * (100 - pct) / 100) / 100;
    }
  
    window.PROMOCOES = PROMOCOES;
    window.promoDe = promoDe;
    window.precoComPromo = precoComPromo;
  
    // ===== ESTILO DO PREÇO ANTIGO / NOVO / SELO (vale para todas as páginas) =====
    if (!document.getElementById('promo-estilo')) {
      var estilo = document.createElement('style');
      estilo.id = 'promo-estilo';
      estilo.textContent =
        '.preco-antigo{color:#8f8d87;font-weight:400;font-size:.85em;margin-right:6px;text-decoration:line-through}' +
        '.detalhe-preco .preco-antigo{font-size:.6em}' +
        '.selo-promo{display:inline-block;margin-left:10px;padding:4px 10px;border-radius:999px;' +
        'background:#fcebeb;color:#791f1f;font-family:Manrope,sans-serif;font-size:.7rem;font-weight:600;' +
        'letter-spacing:.08em;line-height:1.4;vertical-align:middle}';
      document.head.appendChild(estilo);
    }
  
    // ===== CARDS DAS PÁGINAS DE PRODUTOS E INÍCIO =====
    // acha cada link para indexitens.html?id=..., e se o produto está em promoção,
    // troca o primeiro "R$ 0,00" do card por: preço antigo riscado + preço novo
    function idDoLink(a) {
      try {
        return new URL(a.getAttribute('href'), location.href).searchParams.get('id');
      } catch (e) {
        return null;
      }
    }
  
    function aplicarNosCards() {
      var links = document.querySelectorAll('a[href*="indexitens.html"]');
  
      Array.prototype.forEach.call(links, function (a) {
        var id = idDoLink(a);
        if (!promoDe(id)) return;
  
        var card = a.closest('.produto, article, li');
        if (!card || card.dataset.promoAplicada) return;
  
        // se o card já mostra preço riscado (ex.: página de promoções), não mexe
        if (card.querySelector('s, .preco-antigo')) {
          card.dataset.promoAplicada = '1';
          return;
        }
  
        var walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, null);
        var no;
        while ((no = walker.nextNode())) {
          if (REGEX_PRECO.test(no.nodeValue)) break;
        }
        if (!no) return; // preço ainda não apareceu; tenta de novo depois
  
        var m = no.nodeValue.match(REGEX_PRECO);
        var antigo = parseFloat(m[1].replace(/\./g, '') + '.' + m[2]);
        var novo = precoComPromo(antigo, id);
  
        var antes = no.nodeValue.slice(0, m.index);
        var depois = no.nodeValue.slice(m.index + m[0].length);
  
        var frag = document.createDocumentFragment();
        if (antes) frag.appendChild(document.createTextNode(antes));
  
        var riscado = document.createElement('s');
        riscado.className = 'preco-antigo';
        riscado.textContent = m[0];
        frag.appendChild(riscado);
  
        var atual = document.createElement('span');
        atual.className = 'preco-promo';
        atual.textContent = dinheiro(novo);
        frag.appendChild(atual);
  
        if (depois) frag.appendChild(document.createTextNode(depois));
        no.parentNode.replaceChild(frag, no);
  
        // a ordenação por preço da página de produtos passa a usar o preço novo
        if (card.dataset.preco && Math.abs(parseFloat(card.dataset.preco) - antigo) < 0.01) {
          card.dataset.preco = novo;
        }
  
        card.dataset.promoAplicada = '1';
      });
    }
  
    function iniciar() {
      aplicarNosCards();
  
      // se os cards forem montados depois (por outro script), aplica de novo
      var agendado = false;
      new MutationObserver(function () {
        if (agendado) return;
        agendado = true;
        requestAnimationFrame(function () {
          agendado = false;
          aplicarNosCards();
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
  
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', iniciar);
    } else {
      iniciar();
    }
  })();