(function () {
    // Valor mínimo do pedido para ganhar frete grátis. Edite aqui se mudar a regra.
    var META = 299;
  
    // mesma chave usada pelo carrinho, pela página do produto e pela finalização
    var CHAVE_CARRINHO = 'estilo-fashion-carrinho';
  
    var msg     = document.getElementById('frete-msg');
    var valores = document.getElementById('frete-valores');
    var barra   = document.getElementById('frete-barra');
    var fill    = document.getElementById('frete-fill');
    var acao    = document.getElementById('frete-acao');
  
    if (!msg || !valores || !fill || !acao) return;
  
    function brl(n) {
      return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
  
    function subtotal() {
      try {
        var itens = JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
        if (!Array.isArray(itens)) return 0;
        return itens.reduce(function (soma, i) {
          return soma + (i.preco || 0) * (i.qtd || 0);
        }, 0);
      } catch (e) {
        return 0;
      }
    }
  
    function atualizar() {
      var sub = subtotal();
      var pct = sub >= META ? 100 : Math.floor((sub / META) * 100);
  
      fill.style.width = pct + '%';
      if (barra) barra.setAttribute('aria-valuenow', pct);
  
      if (sub <= 0) {
        msg.textContent = 'Seu carrinho está vazio';
        valores.textContent = brl(0) + ' de ' + brl(META);
        acao.textContent = 'Ver produtos';
        acao.href = 'indexprodutos.html';
      } else if (sub >= META) {
        msg.textContent = 'Você ganhou frete grátis!';
        valores.textContent = brl(sub) + ' no carrinho';
        acao.textContent = 'Ir para o carrinho';
        acao.href = 'carrinho.html';
      } else {
        msg.textContent = 'Faltam ' + brl(META - sub) + ' para o frete grátis';
        valores.textContent = brl(sub) + ' de ' + brl(META);
        acao.textContent = 'Continuar comprando';
        acao.href = 'indexprodutos.html';
      }
    }
  
    atualizar();
  
    // se o carrinho mudar em outra aba, a barra acompanha
    window.addEventListener('storage', function (e) {
      if (e.key === CHAVE_CARRINHO) atualizar();
    });
  })();