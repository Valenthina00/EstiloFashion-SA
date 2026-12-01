const categorias = [
  { nome: 'Vestidos',   img: 'img/vestidos.jpg' },
  { nome: 'Blusas',     img: 'img/blusas.jpg' },
  { nome: 'Calças',     img: 'img/calcas.jpg' },
  { nome: 'Conjuntos',  img: 'img/conjuntos.jpg' },
];

const grid = document.querySelector('.categorias');

categorias.forEach((c, i) => {
  const a = document.createElement('a');
  a.href = '#';
  a.className = 'categoria';
  a.innerHTML = `
    <img src="${c.img}" alt="${c.nome}">
    <div class="categoria-texto">
      <h3>${c.nome}</h3>
      <span>${String(i + 1).padStart(2, '0')}</span>
    </div>`;
  grid.appendChild(a);
});