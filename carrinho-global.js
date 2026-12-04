(function () {
  const CHAVE = "estilo-fashion-carrinho";

  const ler = () => {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || []; }
    catch { return []; }
  };

  // Atualiza o número em cima da sacola do cabeçalho
  function atualizarContador() {
    const c = document.getElementById("contador");
    if (!c) return;
    const total = ler().reduce((s, i) => s + i.qtd, 0);
    c.textContent = total;
    c.hidden = total === 0;
  }

  // Clique no botão da sacola de qualquer card:
  // abre a página do produto para escolher tamanho e cor
  document.addEventListener("click", e => {
    const botao = e.target.closest(".btn-carrinho");
    if (!botao) return;

    const card = botao.closest(".produto");
    if (!card) return;

    const link = card.querySelector('a[href*="indexitens.html"]');
    if (link) window.location.href = link.getAttribute("href");
  });

  // Mantém o contador igual se o carrinho mudar em outra aba
  window.addEventListener("storage", e => {
    if (e.key === CHAVE) atualizarContador();
  });

  atualizarContador();
})();