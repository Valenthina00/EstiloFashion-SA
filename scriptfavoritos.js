(function () {
    // Catálogo (mesmos produtos, ids e preços da página de produtos).
    // O desconto vem do PROMOCOES do promo-preco.js, pelo "id".
    var catalogo = [
      { id: "conjunto-horizonte", nome: "Conjunto Horizonte", categoria: "Conjuntos", preco: 329.90, tamanhos: "P, M, G",
        foto: "https://secretocloset.com.br/cdn/shop/files/41_1f898c8a-1b8b-4370-9b6c-6dac929ad006.png?v=1793145317&width=1200" },
      { id: "blusa-serena", nome: "Blusa Serena", categoria: "Blusas", preco: 129.90, tamanhos: "PP, P, M",
        foto: "https://s.uniquechic.com.br/product/2026/09/tbl67-e50-10-2000x3000-1809192909.jpg?format=webp" },
      { id: "calca-alba", nome: "Calça Alba", categoria: "Calças", preco: 199.90, tamanhos: "36, 38, 40, 42",
        foto: "https://static.stealthelook.com.br/wp-content/uploads/2025/03/modelos-de-calca-jeans-tendencia-pantalona-20250311134100.jpg" },
      { id: "camisa-brisa", nome: "Camisa Brisa", categoria: "Camisas", preco: 159.90, tamanhos: "P, M, G",
        foto: "https://principessa.cdn.magazord.com.br/img/2023/07/blog/67585/camisas-brancas-tradicionais-e-eternas.jpg?ims=459x611" },
      { id: "vestido-lumiere", nome: "Vestido Lumiére", categoria: "Vestidos", preco: 239.90, tamanhos: "P, M, G, GG, G3",
        foto: "https://images.tcdn.com.br/img/img_prod/690699/vestido_eloisa_um_modelo_elegante_midi_confeccionado_com_tecido_de_toque_seda_e_as_mangas_no_musseli_13655_1_c4316576951d33e872fb9879be362c3d.jpg" },
      { id: "conjunto-essencia", nome: "Conjunto Essência", categoria: "Conjuntos", preco: 349.90, tamanhos: "P, M",
        foto: "https://cherrymodas.com/cdn/shop/files/177510668738e747457f78502bb5cf7f4a569dbd1a_thumbnail.webp?v=1792522425&width=832" },
      { id: "casaco-aurora", nome: "Casaco Aurora", categoria: "Casacos", preco: 289.90, tamanhos: "M, G, GG",
        foto: "https://tatamartello.cdn.magazord.com.br/img/2025/06/blog/25525/mulher-usando-um-casaco-feminino.jpeg" },
      { id: "sandalia-nuvem", nome: "Sandália Nuvem", categoria: "Acessórios", preco: 189.90, tamanhos: "35 ao 39",
        foto: "https://lorenarodovalho.com.br/wp-content/uploads/2025/02/bf2bf493-464e-4f3b-be22-dc5024549787.jpg" }
    ];
  
    /* ---------- favoritos (guardados no navegador, só os ids) ---------- */
    var CHAVE_FAV = "favoritos";
  
    function lerFavoritos() {
      try {
        var v = JSON.parse(localStorage.getItem(CHAVE_FAV));
        return Array.isArray(v) ? v.map(function (x) { return typeof x === "string" ? x : x && x.id; }).filter(Boolean) : [];
      } catch (e) {
        return [];
      }
    }
    function salvarFavoritos(lista) {
      try { localStorage.setItem(CHAVE_FAV, JSON.stringify(lista)); } catch (e) {}
    }
  
    // usado também nas outras páginas: Favoritos.alternar("vestido-lumiere")
    window.Favoritos = {
      ler: lerFavoritos,
      tem: function (id) { return lerFavoritos().indexOf(id) >= 0; },
      alternar: function (id) {
        var lista = lerFavoritos();
        var i = lista.indexOf(id);
        if (i >= 0) lista.splice(i, 1); else lista.push(id);
        salvarFavoritos(lista);
        return i < 0; // true = agora é favorito
      }
    };
  
    /* ---------- tela ---------- */
    function real(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }); }
    function pctDe(id) { return window.promoDe ? window.promoDe(id) : 0; }
    function finalDe(p) { return window.precoComPromo ? window.precoComPromo(p.preco, p.id) : p.preco; }
  
    var CORACAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11Z"/></svg>';
  
    function desenhar() {
      var ids = lerFavoritos();
      var lista = ids.map(function (id) {
        return catalogo.find(function (p) { return p.id === id; });
      }).filter(Boolean);
  
      var grade = document.getElementById("fv-grade");
      var vazio = document.getElementById("fv-vazio");
      var sub = document.getElementById("fv-sub");
  
      if (lista.length === 0) {
        grade.innerHTML = "";
        grade.hidden = true;
        vazio.hidden = false;
        sub.textContent = "";
        return;
      }
  
      vazio.hidden = true;
      grade.hidden = false;
      sub.textContent = lista.length + (lista.length === 1 ? " peça salva" : " peças que você salvou") + ". Os preços já mostram as promoções ativas.";
  
      grade.innerHTML = lista.map(function (p) {
        var pct = pctDe(p.id);
        return '<article class="fv-card">' +
          '<div class="fv-foto">' +
            '<a href="itens.html?id=' + p.id + '" aria-label="' + p.nome + '"><img src="' + p.foto + '" alt="' + p.nome + '" loading="lazy"></a>' +
            (pct ? '<span class="fv-desc">-' + pct + '%</span>' : '') +
            '<button class="fv-coracao" type="button" data-id="' + p.id + '" aria-label="Remover ' + p.nome + ' dos favoritos">' + CORACAO + '</button>' +
          '</div>' +
          '<div class="fv-info">' +
            '<span class="fv-cat">' + p.categoria + '</span>' +
            '<h3 class="fv-nome"><a href="itens.html?id=' + p.id + '">' + p.nome + '</a></h3>' +
            '<span class="fv-tam">Tamanhos ' + p.tamanhos + '</span>' +
            '<span class="fv-preco">' + (pct ? '<s>' + real(p.preco) + '</s>' : '') + real(finalDe(p)) + '</span>' +
            '<a class="fv-ver" href="itens.html?id=' + p.id + '">Ver produto</a>' +
          '</div>' +
        '</article>';
      }).join("");
    }
  
    document.getElementById("fv-grade").addEventListener("click", function (e) {
      var b = e.target.closest(".fv-coracao");
      if (!b) return;
      window.Favoritos.alternar(b.dataset.id); // remove
      desenhar();
    });
  
    desenhar();
  })();