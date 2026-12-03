// ===== NEWSLETTER =====
const formNewsletter = document.getElementById('form-newsletter');

if (formNewsletter) {
  formNewsletter.addEventListener('submit', (e) => {
    e.preventDefault();                       // impede a página de recarregar
    const input = formNewsletter.querySelector('input');
    const botao = formNewsletter.querySelector('button');

    botao.textContent = 'Inscrito! ✓';
    botao.disabled = true;
    input.value = '';
  });
}

// ===== LINKS PARA A PÁGINA DO PRODUTO =====
// coloque aqui o nome do HTML da página do produto (a que tem id="detalhe")
const PAGINA_PRODUTO = 'indexitens.html';

// "Calça Alba" -> "calca-alba" (igual aos ids do itens.js)
function slug(texto) {
  return texto.trim().toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// clicar em qualquer parte do card abre o produto,
// menos no botão da sacola (que continua adicionando ao carrinho)
document.querySelectorAll('.produto').forEach(function (card) {
  card.style.cursor = 'pointer';
  card.addEventListener('click', function (e) {
    if (e.target.closest('.btn-carrinho')) return;
    var nome = card.querySelector('h3').textContent;
    window.location.href = PAGINA_PRODUTO + '?id=' + slug(nome);
  });
});

// seta do "Destaque: Blusa Serena" no topo
var setaDestaque = document.querySelector('.btn-redondo');
if (setaDestaque) setaDestaque.href = PAGINA_PRODUTO + '?id=blusa-serena';