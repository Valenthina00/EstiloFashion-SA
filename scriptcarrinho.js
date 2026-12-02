// ============================================================
// CONFIGURAÇÃO
// ============================================================
const LIMITE_POR_ITEM = 5;
const CHAVE = "estilo-fashion-carrinho"; // mesma chave em todos os HTMLs do site

// ============================================================
// CATÁLOGO (só usado se existir uma área de testes com id="grade")
// ============================================================
const PRODUTOS = [
  { id: 1, nome: "Vestido Linho Areia", preco: 289.90, imagem: "" },
  { id: 2, nome: "Camisa Algodão Off",  preco: 159.90, imagem: "" },
  { id: 3, nome: "Calça Alfaiataria",   preco: 219.90, imagem: "" },
  { id: 4, nome: "Blazer Estruturado",  preco: 349.90, imagem: "" }
];

// ============================================================
// ESTADO DO CARRINHO (salvo no navegador)
// ============================================================
let itens = carregar();

function carregar() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || []; }
  catch { return []; }
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch {}
}

const brl = n => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const el = id => document.getElementById(id);

// ============================================================
// AÇÕES
// ============================================================
function adicionar(produto) {
  const existente = itens.find(i => i.id === produto.id);

  if (existente) {
    if (existente.qtd >= LIMITE_POR_ITEM) {
      avisar(`Limite de ${LIMITE_POR_ITEM} unidades por item atingido.`);
      return false;
    }
    existente.qtd++;
  } else {
    itens.push({ id: produto.id, nome: produto.nome, preco: produto.preco, imagem: produto.imagem || "", qtd: 1 });
  }
  salvar();
  render();
  avisar(`${produto.nome} adicionado ao carrinho.`);
  return true;
}

function alterarQtd(id, delta) {
  const item = itens.find(i => i.id === id);
  if (!item) return;
  const nova = item.qtd + delta;

  if (nova > LIMITE_POR_ITEM) { avisar(`Limite de ${LIMITE_POR_ITEM} unidades por item atingido.`); return; }
  if (nova < 1) { remover(id); return; }

  item.qtd = nova;
  salvar();
  render();
}

function remover(id) {
  itens = itens.filter(i => i.id !== id);
  salvar();
  render();
}

function esvaziar() {
  itens = [];
  salvar();
  render();
}

// ============================================================
// TELA
// ============================================================
function render() {
  const totalQtd = itens.reduce((s, i) => s + i.qtd, 0);
  const total = itens.reduce((s, i) => s + i.qtd * i.preco, 0);

  // contador da sacola
  const contador = el("contador");
  if (contador) {
    contador.textContent = totalQtd;
    contador.hidden = totalQtd === 0;
  }

  // alterna entre vazio e cheio
  const vazio = el("vazio");
  const cheio = el("cheio");
  if (vazio) vazio.style.display = itens.length ? "none" : "flex";
  if (cheio) cheio.style.display = itens.length ? "block" : "none";

  // lista de itens
  const lista = el("lista");
  if (lista) {
    lista.innerHTML = itens.map(i => {
      const noLimite = i.qtd >= LIMITE_POR_ITEM;
      return `
      <article class="item">
        <div class="foto" style="${i.imagem ? `background-image:url('${i.imagem}')` : ""}"></div>
        <div>
          <h3>${i.nome}</h3>
          <p class="preco-unit">${brl(i.preco)} cada</p>
          <button class="remover" data-remover="${i.id}">Remover</button>
        </div>
        <div class="direita">
          <div class="qtd" role="group" aria-label="Quantidade de ${i.nome}">
            <button data-menos="${i.id}" aria-label="Diminuir">−</button>
            <span>${i.qtd}</span>
            <button data-mais="${i.id}" aria-label="Aumentar" ${noLimite ? "disabled" : ""}>+</button>
          </div>
          ${noLimite ? `<span class="aviso-limite">Máximo de ${LIMITE_POR_ITEM} unidades</span>` : ""}
          <span class="subtotal-item">${brl(i.qtd * i.preco)}</span>
        </div>
      </article>`;
    }).join("");
  }

  // resumo
  if (el("resumo-qtd")) el("resumo-qtd").textContent = totalQtd;
  if (el("resumo-subtotal")) el("resumo-subtotal").textContent = brl(total);
  if (el("resumo-total")) el("resumo-total").textContent = brl(total);
}

// produtos de teste (só aparecem se existir <div id="grade"> no HTML)
function renderTeste() {
  const grade = el("grade");
  if (!grade) return;
  grade.innerHTML = PRODUTOS.map(p => `
    <article class="card">
      <div class="foto" style="${p.imagem ? `background-image:url('${p.imagem}')` : ""}"></div>
      <h3>${p.nome}</h3>
      <div class="linha-card">
        <span class="preco">${brl(p.preco)}</span>
        <button class="add" data-add="${p.id}" aria-label="Adicionar ${p.nome} ao carrinho">+</button>
      </div>
    </article>`).join("");
}

// aviso rápido
let tempoToast;
function avisar(msg) {
  const t = el("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("visivel");
  clearTimeout(tempoToast);
  tempoToast = setTimeout(() => t.classList.remove("visivel"), 2200);
}

// ============================================================
// EVENTOS (um único ouvinte para tudo)
// ============================================================
document.addEventListener("click", e => {
  const alvo = e.target.closest("button");
  if (!alvo) return;

  if (alvo.dataset.add)     adicionar(PRODUTOS.find(p => p.id === Number(alvo.dataset.add)));
  if (alvo.dataset.mais)    alterarQtd(Number(alvo.dataset.mais), +1);
  if (alvo.dataset.menos)   alterarQtd(Number(alvo.dataset.menos), -1);
  if (alvo.dataset.remover) remover(Number(alvo.dataset.remover));
});

if (el("limpar")) el("limpar").addEventListener("click", esvaziar);

if (el("finalizar")) {
  el("finalizar").addEventListener("click", () => {
    avisar("Finalização ainda não conectada.");
  });
}

// mantém várias abas/páginas sincronizadas
window.addEventListener("storage", e => {
  if (e.key === CHAVE) { itens = carregar(); render(); }
});

// para os cards de outras páginas usarem: Carrinho.adicionar({ id, nome, preco, imagem })
window.Carrinho = { adicionar, remover, esvaziar, LIMITE_POR_ITEM };

// ============================================================
// INÍCIO
// ============================================================
render();
renderTeste();