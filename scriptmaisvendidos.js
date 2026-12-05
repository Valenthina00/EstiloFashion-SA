// Lista dos 5 mais vendidos, em ordem de ranking (o primeiro da lista é o #1).
// O desconto NÃO fica aqui: vem do PROMOCOES do promo-preco.js, pelo "id".
// "preco" é o preço original (sem desconto).
// "vendas" é um número de exemplo: troque pelos seus números reais (ou apague a linha do card).
const maisVendidos = [
    {
      id: "vestido-lumiere", nome: "Vestido Lumiére", categoria: "Vestidos", preco: 239.90, vendas: 412,
      foto: "https://images.tcdn.com.br/img/img_prod/690699/vestido_eloisa_um_modelo_elegante_midi_confeccionado_com_tecido_de_toque_seda_e_as_mangas_no_musseli_13655_1_c4316576951d33e872fb9879be362c3d.jpg"
    },
    {
      id: "blusa-serena", nome: "Blusa Serena", categoria: "Blusas", preco: 129.90, vendas: 386,
      foto: "https://s.uniquechic.com.br/product/2026/09/tbl67-e50-10-2000x3000-1809192909.jpg?format=webp"
    },
    {
      id: "conjunto-horizonte", nome: "Conjunto Horizonte", categoria: "Conjuntos", preco: 329.90, vendas: 341,
      foto: "https://secretocloset.com.br/cdn/shop/files/41_1f898c8a-1b8b-4370-9b6c-6dac929ad006.png?v=1793145317&width=1200"
    },
    {
      id: "calca-alba", nome: "Calça Alba", categoria: "Calças", preco: 199.90, vendas: 298,
      foto: "https://static.stealthelook.com.br/wp-content/uploads/2025/03/modelos-de-calca-jeans-tendencia-pantalona-20250311134100.jpg"
    },
    {
      id: "camisa-brisa", nome: "Camisa Brisa", categoria: "Camisas", preco: 159.90, vendas: 254,
      foto: "https://principessa.cdn.magazord.com.br/img/2023/07/blog/67585/camisas-brancas-tradicionais-e-eternas.jpg?ims=459x611"
    }
  ];
  
  let atual = "Todos";
  const categorias = ["Todos"].concat([...new Set(maisVendidos.map(p => p.categoria))]);
  
  const real = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const pctDe = id => (window.promoDe ? window.promoDe(id) : 0);
  const finalDe = p => (window.precoComPromo ? window.precoComPromo(p.preco, p.id) : p.preco);
  
  function desenhar() {
    document.getElementById("mv-filtros").innerHTML = categorias.map(c =>
      `<button class="mv-filtro ${c === atual ? "ativo" : ""}" data-c="${c}">${c}</button>`).join("");
  
    const lista = maisVendidos.filter(p => atual === "Todos" || p.categoria === atual);
  
    document.getElementById("mv-grade").innerHTML = lista.map((p, i) => {
      const pct = pctDe(p.id);
      return `<a class="mv-card" href="indexitens.html?id=${p.id}">
        <div class="mv-foto">
          <img src="${p.foto}" alt="${p.nome}" loading="lazy">
          <span class="mv-rank">#${i + 1} mais vendido</span>
          ${pct ? `<span class="mv-desc">-${pct}%</span>` : ""}
        </div>
        <div class="mv-info">
          <span class="mv-cat">${p.categoria}</span>
          <h3 class="mv-nome">${p.nome}</h3>
          <span class="mv-vendas">+${p.vendas} vendidas no mês</span>
          <span class="mv-preco">${pct ? `<s>${real(p.preco)}</s>` : ""}${real(finalDe(p))}</span>
          <span class="mv-ver">Ver produto</span>
        </div></a>`;
    }).join("");
  }
  
  document.getElementById("mv-filtros").addEventListener("click", e => {
    if (e.target.classList.contains("mv-filtro")) { atual = e.target.dataset.c; desenhar(); }
  });
  desenhar();