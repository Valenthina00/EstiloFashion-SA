// Clicar na foto ou no nome de um produto abre produtovestido.html?id=...
// Funciona em indexinicio.html, indexprodutos.html e abafilros.html

(function () {
  function slug(texto) {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')   // tira acentos
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  document.querySelectorAll('.produto').forEach(card => {
    const nome = card.querySelector('h3');
    const img = card.querySelector('img');
    if (!nome) return;

    const abrir = () => {
      location.href = 'produtovestido.html?id=' + slug(nome.textContent);
    };

    [img, nome].forEach(el => {
      if (!el) return;
      el.style.cursor = 'pointer';
      el.addEventListener('click', abrir);
    });
  });
})();