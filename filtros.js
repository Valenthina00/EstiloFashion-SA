// ===== FILTROS, BUSCA E ORDENAÇÃO =====
// Usado em indexprodutos.html e abavestidos.html
// Tudo fica dentro de (function () { ... })() para não conflitar
// com nomes de variáveis de scriptcarrinho.js e carrinho-global.js

(function () {
  const grade = document.querySelector('.grade-produtos');
  const busca = document.getElementById('buscar-produto');
  const ordem = document.getElementById('mais-relevantes');
  const contagem = document.querySelector('.quantidade');
  const botoes = document.querySelectorAll('.filtros button');

  if (!grade || !busca || !ordem || !contagem) {
    console.error('filtros.js: não encontrei algum elemento da página (grade, busca, ordem ou contagem).');
    return;
  }

  const ehAbaVestidos = document.body.dataset.pagina === 'vestidos';

  // guarda a ordem original dos produtos ("Mais Relevantes")
  const todos = Array.from(grade.querySelectorAll('.produto'));

  // categoria selecionada no momento
  let categoriaAtiva = ehAbaVestidos ? 'vestidos' : 'todos';

  // se chegou de outra aba com #blusas, #calcas etc., já abre filtrado
  if (!ehAbaVestidos && location.hash) {
    const valida = Array.from(botoes).some(b => b.dataset.categoria === location.hash.slice(1));
    if (valida) categoriaAtiva = location.hash.slice(1);
  }

  function nomeDo(produto) {
    return produto.querySelector('h3').textContent;
  }

  function marcarBotaoAtivo() {
    botoes.forEach(b => {
      b.classList.toggle('ativo', b.dataset.categoria === categoriaAtiva);
    });
  }

  function atualizar() {
    const termo = busca.value.toLowerCase().trim();

    // 1) filtra por categoria + busca (nome ou cor)
    let lista = todos.filter(p => {
      const naCategoria = categoriaAtiva === 'todos' || p.dataset.categoria === categoriaAtiva;
      const naBusca =
        nomeDo(p).toLowerCase().includes(termo) ||
        (p.dataset.cor || '').toLowerCase().includes(termo);
      return naCategoria && naBusca;
    });

    // 2) ordena
    switch (ordem.value) {
      case 'menor preço':
        lista.sort((a, b) => parseFloat(a.dataset.preco) - parseFloat(b.dataset.preco));
        break;
      case 'maior preço':
        lista.sort((a, b) => parseFloat(b.dataset.preco) - parseFloat(a.dataset.preco));
        break;
      case 'nome A-Z':
        lista.sort((a, b) => nomeDo(a).localeCompare(nomeDo(b), 'pt-BR'));
        break;
      case 'cor':
        lista.sort((a, b) => (a.dataset.cor || '').localeCompare(b.dataset.cor || '', 'pt-BR'));
        break;
      case 'tamanhos':
        lista.sort((a, b) =>
          (b.dataset.tamanhos || '').split(',').length - (a.dataset.tamanhos || '').split(',').length);
        break;
      default:
        lista.sort((a, b) => todos.indexOf(a) - todos.indexOf(b));
    }

    // 3) mostra só os que passaram no filtro, na ordem escolhida
    todos.forEach(p => { p.hidden = true; p.style.display = 'none'; });
    lista.forEach(p => {
      p.hidden = false;
      p.style.display = '';
      grade.appendChild(p);
    });

    // 4) atualiza o texto "X produtos encontrados"
    contagem.textContent = lista.length === 1
      ? '1 produto encontrado'
      : lista.length + ' produtos encontrados';
  }

  // ===== cliques nos botões de categoria =====
  botoes.forEach(botao => {
    botao.addEventListener('click', () => {
      const categoria = botao.dataset.categoria;

      if (ehAbaVestidos) {
        if (categoria === 'vestidos') return;
        location.href = 'indexprodutos.html' + (categoria === 'todos' ? '' : '#' + categoria);
      } else if (categoria === 'vestidos') {
        location.href = 'abafiltros.html';
      } else {
        categoriaAtiva = categoria;
        marcarBotaoAtivo();
        atualizar();
      }
    });
  });

  busca.addEventListener('input', atualizar);
  busca.addEventListener('search', atualizar); // quando clica no X do campo de busca
  ordem.addEventListener('change', atualizar);

  marcarBotaoAtivo();
  atualizar();
})();
