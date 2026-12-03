 // ===== CLIQUE NO CARD ABRE A PÁGINA DO PRODUTO =====
      document.addEventListener('click', function (e) {
        var card = e.target.closest('.produto');
        if (!card) return;
        if (e.target.closest('.btn-carrinho')) return; // botão da sacola continua normal
        if (e.target.closest('a')) return;             // links já levam sozinhos
        var link = card.querySelector('h3 a');
        if (link) window.location.href = link.getAttribute('href');
      }, true);

      // ===== BUSCA E ORDENAÇÃO =====
      var grade = document.getElementById('grade');
      var busca = document.getElementById('buscar-produto');
      var ordem = document.getElementById('mais-relevantes');
      var qtd = document.getElementById('quantidade');
      var vazio = document.getElementById('vazio');
      var original = Array.prototype.slice.call(grade.querySelectorAll('.produto'));

      function normalizar(t) {
        return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      }

      function atualizar() {
        var termo = normalizar(busca.value.trim());
        var lista = original.slice();

        if (ordem.value === 'menor') lista.sort(function (a, b) { return a.dataset.preco - b.dataset.preco; });
        if (ordem.value === 'maior') lista.sort(function (a, b) { return b.dataset.preco - a.dataset.preco; });
        if (ordem.value === 'nome') lista.sort(function (a, b) { return a.dataset.nome.localeCompare(b.dataset.nome, 'pt-BR'); });

        var visiveis = 0;
        lista.forEach(function (card) {
          var ok = normalizar(card.dataset.nome).indexOf(termo) !== -1;
          card.hidden = !ok;
          if (ok) visiveis++;
          grade.appendChild(card);
        });

        qtd.textContent = visiveis + (visiveis === 1 ? ' produto encontrado' : ' produtos encontrados');
        vazio.hidden = visiveis !== 0;
      }

      busca.addEventListener('input', atualizar);
      ordem.addEventListener('change', atualizar);
    