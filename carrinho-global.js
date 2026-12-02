(function () {
    const LIMITE = 5;
    const CHAVE = "estilo-fashion-carrinho";
  
    const ler = () => { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } };
    const gravar = itens => { try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch {} };
  
    function atualizarContador() {
      const c = document.getElementById("contador");
      if (!c) return;
      const total = ler().reduce((s, i) => s + i.qtd, 0);
      c.textContent = total;
      c.hidden = total === 0;
    }
  
    let tempo;
    function avisar(msg) {
      let t = document.getElementById("toast");
      if (!t) {
        t = document.createElement("div");
        t.id = "toast";
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.classList.add("visivel");
      clearTimeout(tempo);
      tempo = setTimeout(() => t.classList.remove("visivel"), 2200);
    }
  
    function adicionar(p) {
      const itens = ler();
      const existente = itens.find(i => i.id === p.id);
  
      if (existente) {
        if (existente.qtd >= LIMITE) {
          avisar("Limite de " + LIMITE + " unidades por item atingido.");
          return;
        }
        existente.qtd++;
      } else {
        itens.push({ id: p.id, nome: p.nome, preco: p.preco, imagem: p.imagem, qtd: 1 });
      }
      gravar(itens);
      atualizarContador();
      avisar(p.nome + " adicionado ao carrinho.");
    }
  
    function idDoNome(nome) {
      let h = 0;
      for (const c of nome) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      return h;
    }
  
    function lerPreco(texto) {
      return Number(texto.replace("R$", "").replace(/\./g, "").replace(",", ".").trim());
    }
  
    // Clique no botão da sacola de qualquer card
    document.addEventListener("click", e => {
      const botao = e.target.closest(".btn-carrinho");
      if (!botao) return;
  
      const card = botao.closest(".produto");
      const nome = card.querySelector("h3").textContent.trim();
  
      adicionar({
        id: idDoNome(nome),
        nome: nome,
        preco: lerPreco(card.querySelector(".informacoes p").textContent),
        imagem: card.querySelector("img").src
      });
    });
  
    atualizarContador();
  })();