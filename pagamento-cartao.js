(function () {
    console.log("pagamento-cartao.js carregado"); // se isto não aparecer no Console (F12), o arquivo não está sendo carregado
  
    var PARCELAS_MAX = 3; // até 3x sem juros
    var estado = { total: 0, botaoOriginal: null, liberado: false };
  
    function real(v) {
      return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }
  
    /* ---------- lê o total e a forma de pagamento da própria página ---------- */
    function lerTotal() {
      var els = document.querySelectorAll("body *");
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.closest(".pc-fundo")) continue;
        if (el.children.length === 0 && el.textContent.trim().toLowerCase() === "total") {
          var pai = el.parentElement;
          var m = pai && pai.textContent.match(/R\$\s*(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})/g);
          if (m) {
            var ultimo = m[m.length - 1].replace(/[^\d,]/g, "").replace(",", ".");
            return parseFloat(ultimo) || 0;
          }
        }
      }
      return 0;
    }
  
    function formaEscolhida() {
      var marcados = document.querySelectorAll('input[type="radio"]:checked, [aria-checked="true"]');
      for (var i = 0; i < marcados.length; i++) {
        var r = marcados[i];
        if (r.closest(".pc-fundo")) continue;
        var texto = ((r.closest("label") || r.parentElement).textContent || "") + " " +
                    (r.value || "") + " " + (r.id || "") + " " + (r.name || "");
        if (/pix|cart[aã]o|cartao|cr[eé]dito|boleto/i.test(texto)) return texto;
      }
      return "";
    }
  
    function escolheuCartao() {
      return /cart[aã]o|cartao|cr[eé]dito/i.test(formaEscolhida());
    }
  
    /* ---------- janela ---------- */
    var fundo = document.createElement("div");
    fundo.className = "pc-fundo";
    fundo.innerHTML =
      '<div class="pc-janela" role="dialog" aria-modal="true" aria-labelledby="pc-titulo">' +
        '<button class="pc-fechar" type="button" aria-label="Fechar">×</button>' +
        '<div id="pc-formulario">' +
          '<h2 id="pc-titulo">Cartão de crédito</h2>' +
          '<p class="pc-sub">Preencha os dados do cartão e escolha as parcelas.</p>' +
          '<div class="pc-previa">' +
            '<div class="pc-previa-topo"><span>Crédito</span><span id="pc-pv-bandeira"></span></div>' +
            '<div class="pc-previa-num" id="pc-pv-num">•••• •••• •••• ••••</div>' +
            '<div class="pc-previa-base"><span id="pc-pv-nome">Nome no cartão</span><span id="pc-pv-val">MM/AA</span></div>' +
          '</div>' +
          '<div class="pc-campo" id="c-num"><label for="pc-num">Número do cartão</label>' +
            '<input id="pc-num" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000">' +
            '<span class="pc-msg">Número de cartão inválido.</span></div>' +
          '<div class="pc-campo" id="c-nome"><label for="pc-nome">Nome impresso no cartão</label>' +
            '<input id="pc-nome" autocomplete="cc-name" placeholder="Como está no cartão">' +
            '<span class="pc-msg">Informe o nome como está no cartão.</span></div>' +
          '<div class="pc-linha">' +
            '<div class="pc-campo" id="c-val"><label for="pc-val">Validade</label>' +
              '<input id="pc-val" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/AA" maxlength="5">' +
              '<span class="pc-msg">Validade inválida.</span></div>' +
            '<div class="pc-campo" id="c-cvv"><label for="pc-cvv">CVV</label>' +
              '<input id="pc-cvv" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4">' +
              '<span class="pc-msg">CVV inválido.</span></div>' +
          '</div>' +
          '<div class="pc-campo"><label>Parcelamento (até 3x sem juros)</label>' +
            '<div class="pc-parcelas" id="pc-parcelas"></div></div>' +
          '<div class="pc-total"><span>Total</span><strong id="pc-total">R$ 0,00</strong></div>' +
          '<button class="pc-pagar" id="pc-pagar" type="button">Pagar agora</button>' +
          '<p class="pc-seguro">🔒 Seus dados do cartão não são guardados neste site.</p>' +
        '</div>' +
        '<div id="pc-sucesso" class="pc-ok" hidden>' +
          '<div class="pc-ok-icone">✓</div>' +
          '<h2>Pagamento aprovado</h2>' +
          '<p id="pc-ok-texto"></p>' +
          '<button class="pc-pagar" id="pc-ok-fechar" type="button">Concluir</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(fundo);
  
    function $(id) { return document.getElementById(id); }
  
    /* ---------- parcelas (1x, 2x e 3x visíveis) ---------- */
    function montarParcelas() {
      var html = "";
      for (var n = 1; n <= PARCELAS_MAX; n++) {
        var v = estado.total > 0 ? Math.round((estado.total * 100) / n) / 100 : 0;
        html +=
          '<label class="pc-parcela">' +
            '<input type="radio" name="pc-parc" value="' + n + '"' + (n === 1 ? " checked" : "") + '>' +
            '<span>' + n + 'x de ' + real(v) + '</span>' +
            '<em>' + (n === 1 ? "à vista" : "sem juros") + '</em>' +
          '</label>';
      }
      $("pc-parcelas").innerHTML = html;
    }
  
    function parcelaEscolhida() {
      var r = document.querySelector('input[name="pc-parc"]:checked');
      return r ? parseInt(r.value, 10) : 1;
    }
  
    /* ---------- bandeira, máscara e validação ---------- */
    function bandeira(n) {
      if (/^4/.test(n)) return "Visa";
      if (/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
      if (/^3[47]/.test(n)) return "Amex";
      if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(n)) return "Elo";
      if (/^(606282|3841)/.test(n)) return "Hipercard";
      return "";
    }
  
    function luhn(n) {
      var soma = 0, dobra = false;
      for (var i = n.length - 1; i >= 0; i--) {
        var d = parseInt(n.charAt(i), 10);
        if (dobra) { d *= 2; if (d > 9) d -= 9; }
        soma += d;
        dobra = !dobra;
      }
      return soma % 10 === 0;
    }
  
    function formatarNumero(valor) {
      var n = valor.replace(/\D/g, "").slice(0, 16);
      if (/^3[47]/.test(n)) {
        n = n.slice(0, 15);
        return [n.slice(0, 4), n.slice(4, 10), n.slice(10)].filter(Boolean).join(" ");
      }
      return n.replace(/(\d{4})(?=\d)/g, "$1 ");
    }
  
    function validadeOk(v) {
      var m = v.match(/^(\d{2})\/(\d{2})$/);
      if (!m) return false;
      var mes = parseInt(m[1], 10), ano = 2000 + parseInt(m[2], 10);
      if (mes < 1 || mes > 12) return false;
      var hoje = new Date();
      var fim = new Date(ano, mes, 0, 23, 59, 59);
      return fim >= hoje && ano <= hoje.getFullYear() + 20;
    }
  
    function marcar(idCampo, ok) {
      $(idCampo).classList.toggle("erro", !ok);
      return ok;
    }
  
    function atualizarPrevia() {
      var n = $("pc-num").value.replace(/\D/g, "");
      $("pc-pv-num").textContent = n ? formatarNumero(n) : "•••• •••• •••• ••••";
      $("pc-pv-bandeira").textContent = bandeira(n);
      $("pc-pv-nome").textContent = $("pc-nome").value.trim() || "Nome no cartão";
      $("pc-pv-val").textContent = $("pc-val").value || "MM/AA";
    }
  
    /* ---------- abrir / fechar ---------- */
    function limpar() {
      ["pc-num", "pc-nome", "pc-val", "pc-cvv"].forEach(function (id) { $(id).value = ""; });
      ["c-num", "c-nome", "c-val", "c-cvv"].forEach(function (id) { $(id).classList.remove("erro"); });
      atualizarPrevia();
    }
  
    function abrir() {
      estado.total = lerTotal();
      $("pc-total").textContent = real(estado.total);
      $("pc-formulario").hidden = false;
      $("pc-sucesso").hidden = true;
      $("pc-pagar").disabled = false;
      $("pc-pagar").textContent = "Pagar agora";
      montarParcelas();
      fundo.classList.add("aberto");
      document.body.style.overflow = "hidden";
      setTimeout(function () { $("pc-num").focus(); }, 50);
    }
  
    function fechar() {
      fundo.classList.remove("aberto");
      document.body.style.overflow = "";
      limpar();
    }
  
    /* depois de pagar: chama o botão original, para o seu "pedido confirmado" aparecer só agora */
    function concluir() {
      fechar();
      var b = estado.botaoOriginal;
      if (b) {
        estado.liberado = true;
        try { b.click(); } finally { estado.liberado = false; }
      }
    }
  
    /* ---------- eventos da janela ---------- */
    fundo.querySelector(".pc-fechar").addEventListener("click", fechar);
    $("pc-ok-fechar").addEventListener("click", concluir);
    fundo.addEventListener("click", function (e) {
      if (e.target === fundo && !$("pc-formulario").hidden) fechar();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && fundo.classList.contains("aberto") && !$("pc-formulario").hidden) fechar();
    });
  
    $("pc-num").addEventListener("input", function () {
      this.value = formatarNumero(this.value);
      atualizarPrevia();
    });
    $("pc-nome").addEventListener("input", function () {
      this.value = this.value.replace(/[^A-Za-zÀ-ÿ' ]/g, "").toUpperCase();
      atualizarPrevia();
    });
    $("pc-val").addEventListener("input", function () {
      var n = this.value.replace(/\D/g, "").slice(0, 4);
      this.value = n.length > 2 ? n.slice(0, 2) + "/" + n.slice(2) : n;
      atualizarPrevia();
    });
    $("pc-cvv").addEventListener("input", function () {
      this.value = this.value.replace(/\D/g, "").slice(0, 4);
    });
  
    /* ---------- pagar ---------- */
    $("pc-pagar").addEventListener("click", function () {
      var numero = $("pc-num").value.replace(/\D/g, "");
      var amex = /^3[47]/.test(numero);
  
      var okNum = marcar("c-num", numero.length >= 13 && luhn(numero) && (amex ? numero.length === 15 : numero.length >= 14));
      var okNome = marcar("c-nome", $("pc-nome").value.trim().split(/\s+/).length >= 2);
      var okVal = marcar("c-val", validadeOk($("pc-val").value));
      var okCvv = marcar("c-cvv", new RegExp("^\\d{" + (amex ? 4 : 3) + "}$").test($("pc-cvv").value));
      if (!(okNum && okNome && okVal && okCvv)) return;
  
      var botao = this;
      botao.disabled = true;
      botao.textContent = "Processando...";
  
      var resumo = {
        bandeira: bandeira(numero) || "Cartão",
        final: numero.slice(-4),
        parcelas: parcelaEscolhida(),
        total: estado.total
      };
  
      /* >>> AQUI entra o serviço de pagamento de verdade (Mercado Pago, Stripe, Pagar.me...).
         Você manda os dados para o serviço, que devolve um "token" ou a aprovação.
         Abaixo é só uma simulação de 1,5 segundo. */
      setTimeout(function () {
        limpar();
        $("pc-formulario").hidden = true;
        $("pc-sucesso").hidden = false;
        $("pc-ok-texto").textContent =
          resumo.bandeira + " final " + resumo.final + " · " +
          resumo.parcelas + "x de " + real(resumo.total / resumo.parcelas) + " · Total " + real(resumo.total);
  
        document.dispatchEvent(new CustomEvent("pagamento-aprovado", { detail: resumo }));
      }, 1500);
    });
  
    /* ---------- intercepta o "Confirmar pedido" quando a forma é cartão ---------- */
    function ehConfirmar(el) {
      if (!el || el.closest(".pc-fundo")) return false;
      var rotulo = el.value || el.textContent || "";
      return /confirmar\s*(o\s*)?pedido|finalizar\s*(o\s*)?pedido|finalizar\s*compra/i.test(rotulo);
    }
  
    // roda na "window" em fase de captura: antes de qualquer outro código do site
    window.addEventListener("click", function (e) {
      if (estado.liberado) return;
      var alvo = e.target.closest && e.target.closest("button, a, input[type='submit'], input[type='button']");
      if (!ehConfirmar(alvo)) return;
      if (!escolheuCartao()) return; // Pix e boleto seguem o fluxo normal
  
      e.preventDefault();
      e.stopImmediatePropagation();
      estado.botaoOriginal = alvo;
      abrir();
    }, true);
  
    // caso o pedido seja confirmado pelo envio do formulário (ou tecla Enter)
    window.addEventListener("submit", function (e) {
      if (estado.liberado) return;
      if (e.target.closest && e.target.closest(".pc-fundo")) return;
      if (!escolheuCartao()) return;
  
      e.preventDefault();
      e.stopImmediatePropagation();
      var f = e.target;
      estado.botaoOriginal = f.querySelector("button[type='submit'], input[type='submit'], button:not([type])");
      abrir();
    }, true);
  
    // para chamar manualmente, se precisar: abrirPagamentoCartao()
    window.abrirPagamentoCartao = abrir;
  
    atualizarPrevia();
  })();