(function () {
    var CHAVE_PEDIDO   = 'pedidoBoletoEstilo';
    var CHAVE_CARRINHO = 'estilo-fashion-carrinho';
    var DIAS_VENCIMENTO = 3;
  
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
      return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    function esc(t) {
      var d = document.createElement('div');
      d.textContent = t == null ? '' : String(t);
      return d.innerHTML;
    }
    function fmtData(ms) {
      return new Date(ms).toLocaleDateString('pt-BR');
    }
    function aviso(texto) {
      var t = $('toast');
      if (!t) return;
      t.textContent = texto;
      t.classList.add('visivel');
      clearTimeout(t._timer);
      t._timer = setTimeout(function () { t.classList.remove('visivel'); }, 2400);
    }
  
    // contador da sacola
    var carrinho = lerLS(CHAVE_CARRINHO, []);
    var qtdSacola = Array.isArray(carrinho)
      ? carrinho.reduce(function (s, i) { return s + (i.qtd || 0); }, 0) : 0;
    var cont = $('contador');
    if (cont) { cont.textContent = qtdSacola; cont.hidden = qtdSacola === 0; }
  
    // ===== CÁLCULO DO BOLETO (simulação) =====
    function mod10(num) {
      var soma = 0, peso = 2;
      for (var i = num.length - 1; i >= 0; i--) {
        var p = Number(num[i]) * peso;
        if (p > 9) p = Math.floor(p / 10) + (p % 10);
        soma += p;
        peso = peso === 2 ? 1 : 2;
      }
      return (10 - (soma % 10)) % 10;
    }
  
    function mod11(num) {
      var soma = 0, peso = 2;
      for (var i = num.length - 1; i >= 0; i--) {
        soma += Number(num[i]) * peso;
        peso = peso === 9 ? 2 : peso + 1;
      }
      var r = 11 - (soma % 11);
      return (r === 0 || r === 10 || r === 11) ? 1 : r;
    }
  
    function fatorVencimento(ms) {
      var base = new Date(1997, 9, 7);
      var dias = Math.round((ms - base.getTime()) / 86400000);
      if (dias > 9999) dias = dias - 9000;
      return String(dias).padStart(4, '0');
    }
  
    function gerarBoleto(pedido) {
      var venc = pedido.criadoEm + DIAS_VENCIMENTO * 86400000;
      var banco = '999', moeda = '9';
      var fator = fatorVencimento(venc);
      var valorStr = String(Math.round(pedido.total * 100)).padStart(10, '0');
      var livre = String(pedido.criadoEm).padStart(25, '0').slice(-25);
  
      var dv = mod11(banco + moeda + fator + valorStr + livre);
      var codigoBarras = banco + moeda + dv + fator + valorStr + livre;
  
      var c1 = banco + moeda + livre.slice(0, 5);
      var c2 = livre.slice(5, 15);
      var c3 = livre.slice(15, 25);
      var linha =
        c1.slice(0, 5) + '.' + c1.slice(5) + mod10(c1) + ' ' +
        c2.slice(0, 5) + '.' + c2.slice(5) + mod10(c2) + ' ' +
        c3.slice(0, 5) + '.' + c3.slice(5) + mod10(c3) + ' ' +
        dv + ' ' + fator + valorStr;
  
      return { venc: venc, codigoBarras: codigoBarras, linha: linha };
    }
  
    // ===== CÓDIGO DE BARRAS (Intercalado 2 de 5) =====
    var ITF = ['nnwwn','wnnnw','nwnnw','wwnnn','nnwnw','wnwnn','nwwnn','nnnww','wnnwn','nwnwn'];
  
    function svgBarras(digitos) {
      var N = 1, W = 3, altura = 60, x = 0, rects = '';
      function barra(larg, preta) {
        if (preta) rects += '<rect x="' + x + '" y="0" width="' + larg + '" height="' + altura + '"/>';
        x += larg;
      }
      'nnnn'.split('').forEach(function (c, i) { barra(c === 'n' ? N : W, i % 2 === 0); });
      for (var i = 0; i < digitos.length; i += 2) {
        var a = ITF[digitos[i]], b = ITF[digitos[i + 1]];
        for (var k = 0; k < 5; k++) {
          barra(a[k] === 'n' ? N : W, true);
          barra(b[k] === 'n' ? N : W, false);
        }
      }
      'wnn'.split('').forEach(function (c, i) { barra(c === 'n' ? N : W, i % 2 === 0); });
      return '<svg viewBox="0 0 ' + x + ' ' + altura + '" preserveAspectRatio="none" role="img" ' +
        'aria-label="Código de barras do boleto" fill="#2b2d2a">' + rects + '</svg>';
    }
  
    // ===== PEDIDO =====
    var pedido = lerLS(CHAVE_PEDIDO, null);
  
    if (!pedido || !pedido.total || !pedido.criadoEm) {
      $('sem-pedido').hidden = false;
      return;
    }
  
    // guarda o boleto no pedido para o código não mudar ao recarregar
    if (!pedido.boleto) {
      pedido.boleto = gerarBoleto(pedido);
      gravarLS(CHAVE_PEDIDO, pedido);
    }
  
    function situacao() {
      if (pedido.pago) return 'pago';
      if (Date.now() > pedido.boleto.venc + 86400000 - 1) return 'vencido';
      return 'aberto';
    }
  
    // ===== TELA =====
    function renderBoleto() {
      var s = situacao();
      var b = pedido.boleto;
  
      var rotulo = s === 'pago' ? 'Pagamento confirmado'
                 : s === 'vencido' ? 'Boleto vencido'
                 : 'Aguardando pagamento';
  
      var titulo = s === 'pago' ? 'Pagamento confirmado'
                 : s === 'vencido' ? 'Este boleto venceu'
                 : 'Pague seu boleto';
  
      var sub = s === 'pago'
        ? 'Recebemos o seu pagamento. Estamos preparando o envio do pedido.'
        : s === 'vencido'
          ? 'O prazo para pagamento terminou e o pedido foi cancelado. Faça um novo pedido quando quiser.'
          : 'Seu pedido foi reservado. Pague até ' + fmtData(b.venc) + ' para liberarmos o envio.';
  
      $('b-titulo').textContent = titulo;
      $('b-sub').textContent = sub;
  
      var html =
        '<span class="b-status ' + s + '">' + rotulo + '</span>' +
        '<div class="b-topo">' +
          '<div><p class="b-rotulo">Vencimento</p><p class="b-destaque">' + fmtData(b.venc) + '</p></div>' +
          '<div><p class="b-rotulo">Valor</p><p class="b-destaque">' + dinheiro(pedido.total) + '</p></div>' +
        '</div>';
        if (s === 'aberto') {
            html +=
              '<div class="b-barras">' + svgBarras(b.codigoBarras) + '</div>' +
              '<p class="b-rotulo">Linha digitável</p>' +
              '<p class="b-linha-digitavel">' + esc(b.linha) + '</p>' +
              '<div class="b-acoes">' +
                '<button type="button" class="b-btn" data-acao="copiar">Copiar código</button>' +
                '<button type="button" class="b-btn claro" data-acao="imprimir">Imprimir boleto</button>' +
              '</div>';
          } else if (s === 'pago') {
            html += '<div class="b-acoes"><a href="produtos.html" class="b-btn">Continuar comprando</a></div>';
          } else {
            html += '<div class="b-acoes"><a href="produtos.html" class="b-btn">Ver produtos</a></div>';
          }
  
      $('b-card').innerHTML = html;
    }
  
    function renderResumo() {
      $('b-num').textContent = pedido.numero || '';
      $('b-itens').innerHTML = (pedido.itens || []).map(function (i) {
        var meta = [i.tamanho, i.cor].filter(Boolean).map(esc).join(' · ');
        return '<div class="item-b">' +
          '<img src="' + esc(i.imagem) + '" alt="' + esc(i.nome) + '">' +
          '<div><p class="nome">' + esc(i.nome) + '</p>' +
          '<p class="meta">' + (meta ? meta + ' · ' : '') + 'Qtd ' + (i.qtd || 0) + '</p></div>' +
          '<span class="preco">' + dinheiro((i.preco || 0) * (i.qtd || 0)) + '</span>' +
        '</div>';
      }).join('');
  
      $('b-subtotal').textContent = dinheiro(pedido.subtotal);
      $('b-frete').textContent = pedido.frete === 0 ? 'Grátis' : dinheiro(pedido.frete);
      $('b-total').textContent = dinheiro(pedido.total);
  
      var e = pedido.endereco || {};
      $('b-endereco').innerHTML =
        esc(e.rua) + ', ' + esc(e.numero) + (e.complemento ? ' - ' + esc(e.complemento) : '') + '<br>' +
        esc(e.bairro) + ' · ' + esc(e.cidade) + '/' + esc(e.estado) + '<br>CEP ' + esc(e.cep);
  
      var env = pedido.envio;
      if (env) {
        $('b-envio').textContent =
          'Envio ' + String(env.nome).toLowerCase() + ' · ' + env.min +
          (env.max !== env.min ? ' a ' + env.max : '') + ' dias úteis após a compensação';
      }
    }
  
    // ===== AÇÕES =====
    function copiar(btn) {
      var texto = pedido.boleto.linha.replace(/\D/g, '');
      function ok() {
        var antes = btn.textContent;
        btn.textContent = 'Código copiado!';
        setTimeout(function () { btn.textContent = antes; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(ok, ok);
      } else {
        var t = document.createElement('textarea');
        t.value = texto;
        document.body.appendChild(t);
        t.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(t);
        ok();
      }
    }
  
    function imprimir() {
      var b = pedido.boleto;
      var w = window.open('', '_blank');
      if (!w) { aviso('Permita pop-ups para imprimir o boleto'); return; }
      w.document.write(
        '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Boleto | Estilo Fashion</title>' +
        '<style>body{font-family:Arial,sans-serif;padding:32px;color:#2b2d2a;max-width:720px;margin:auto}' +
        'h1{font-weight:400;margin:0 0 4px}.s{color:#8f8d87;margin:0 0 24px}' +
        '.l{display:flex;justify-content:space-between;border:1px solid #ccc;padding:12px 16px;margin-bottom:8px}' +
        '.b{margin:24px 0;height:70px}.b svg{width:100%;height:100%}' +
        '.c{font-size:18px;letter-spacing:1px;font-weight:bold}small{color:#8f8d87}</style></head><body>' +
        '<div class="l"><span>Vencimento</span><strong>' + fmtData(b.venc) + '</strong></div>' +
        '<div class="l"><span>Valor</span><strong>' + dinheiro(pedido.total) + '</strong></div>' +
        '<div class="b">' + svgBarras(b.codigoBarras) + '</div>' +
        '<p class="c">' + esc(b.linha) + '</p>' +
        '<script>window.onload=function(){window.print()}<\/script></body></html>'
      );
      w.document.close();
    }
  
    function pagar() {
      pedido.pago = true;
      gravarLS(CHAVE_PEDIDO, pedido);
      renderBoleto();
      window.scrollTo(0, 0);
      aviso('Pagamento confirmado');
    }
  
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-acao]');
      if (!btn) return;
      var acao = btn.getAttribute('data-acao');
      if (acao === 'copiar') copiar(btn);
      if (acao === 'imprimir') imprimir();
      if (acao === 'pagar') pagar();
    });
  
    // ===== INÍCIO =====
    renderResumo();
    renderBoleto();
    $('com-pedido').hidden = false;
  })();