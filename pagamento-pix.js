(function () {
    console.log("pagamento-pix.js carregado");
  
    // ===== CONFIGURAÇÃO: troque pelos dados da loja =====
    var CHAVE_PIX = 'SUA-CHAVE-PIX-AQUI'; // CPF/CNPJ (só números), e-mail, telefone (+55...) ou chave aleatória
    var NOME_RECEBEDOR = 'ESTILO FASHION'; // até 25 caracteres
    var CIDADE = 'ITAJAI';                 // até 15 caracteres, sem acento
  
    var estado = { botaoOriginal: null, liberado: false };
  
    function $(id) { return document.getElementById(id); }
    function real(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  
    // ---------- Pix "copia e cola" (BR Code) ----------
    function tlv(id, valor) {
      valor = String(valor);
      return id + ('0' + valor.length).slice(-2) + valor;
    }
    function crc16(texto) {
      var c = 0xFFFF;
      for (var i = 0; i < texto.length; i++) {
        c ^= texto.charCodeAt(i) << 8;
        for (var b = 0; b < 8; b++) {
          c = (c & 0x8000) ? ((c << 1) ^ 0x1021) : (c << 1);
          c &= 0xFFFF;
        }
      }
      return ('0000' + c.toString(16).toUpperCase()).slice(-4);
    }
    function limpar(t, max) {
      return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().slice(0, max);
    }
    function gerarPayload(valor) {
      var conta = tlv('00', 'br.gov.bcb.pix') + tlv('01', CHAVE_PIX);
      var p = tlv('00', '01') + tlv('01', '11') + tlv('26', conta) +
              tlv('52', '0000') + tlv('53', '986') + tlv('54', valor.toFixed(2)) +
              tlv('58', 'BR') + tlv('59', limpar(NOME_RECEBEDOR, 25)) +
              tlv('60', limpar(CIDADE, 15)) + tlv('62', tlv('05', '***')) + '6304';
      return p + crc16(p);
    }
  
    // ---------- leitura da página ----------
    function lerTotal() {
      var el = $('r-total');
      if (!el) return 0;
      var n = el.textContent.replace(/[^\d,]/g, '').replace(',', '.');
      return parseFloat(n) || 0;
    }
    function pixSelecionado() {
      var r = document.querySelector('input[name="pagamento"]:checked');
      return !!r && r.value === 'pix';
    }
  
    // ---------- janela ----------
    var fundo = document.createElement('div');
    fundo.className = 'px-fundo';
    fundo.innerHTML =
      '<div class="px-janela" role="dialog" aria-modal="true" aria-labelledby="px-titulo">' +
        '<button class="px-fechar" type="button" aria-label="Fechar">×</button>' +
        '<h2 id="px-titulo">Pague com Pix</h2>' +
        '<p class="px-valor" id="px-valor">R$ 0,00</p>' +
        '<div class="px-qr" id="px-qr"></div>' +
        '<p class="px-passo">Abra o app do seu banco e escaneie o QR code, ou use o código abaixo.</p>' +
        '<div class="px-copia">' +
          '<input type="text" id="px-codigo" readonly aria-label="Código Pix copia e cola">' +
          '<button type="button" id="px-copiar">Copiar</button>' +
        '</div>' +
        '<button class="px-pago" id="px-pago" type="button">Já fiz o pagamento</button>' +
      '</div>';
    document.body.appendChild(fundo);
  
    function abrir() {
      var total = lerTotal();
      var payload = gerarPayload(total);
      $('px-valor').textContent = real(total);
      $('px-codigo').value = payload;
  
      var qr = $('px-qr');
      qr.innerHTML = '';
      if (window.QRCode) {
        new QRCode(qr, { text: payload, width: 180, height: 180, correctLevel: QRCode.CorrectLevel.M });
      } else {
        qr.innerHTML = '<p class="px-aviso">QR code indisponível. Use o código abaixo.</p>';
      }
      fundo.classList.add('aberto');
      document.body.style.overflow = 'hidden';
    }
  
    function fechar() {
      fundo.classList.remove('aberto');
      document.body.style.overflow = '';
    }
  
    function concluir() {
      fechar();
      var b = estado.botaoOriginal;
      if (b) {
        estado.liberado = true;
        try { b.click(); } finally { estado.liberado = false; }
      }
    }
  
    // ---------- eventos da janela ----------
    fundo.querySelector('.px-fechar').addEventListener('click', fechar);
    $('px-pago').addEventListener('click', concluir);
    fundo.addEventListener('click', function (e) { if (e.target === fundo) fechar(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && fundo.classList.contains('aberto')) fechar();
    });
  
    $('px-copiar').addEventListener('click', function () {
      var campo = $('px-codigo');
      var btn = this;
      function ok() {
        btn.textContent = 'Copiado ✓';
        setTimeout(function () { btn.textContent = 'Copiar'; }, 2000);
      }
      function fallback() {
        campo.select();
        try { document.execCommand('copy'); ok(); } catch (e) {}
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(campo.value).then(ok, fallback);
      } else { fallback(); }
    });
  
    // ---------- intercepta o "Confirmar pedido" quando a forma é Pix ----------
    function ehConfirmar(el) {
      if (!el || el.closest('.px-fundo') || el.closest('.pc-fundo')) return false;
      if (el.id === 'confirmar') return true;
      var rotulo = el.value || el.textContent || '';
      return /confirmar\s*(o\s*)?pedido|finalizar\s*(o\s*)?pedido|finalizar\s*compra/i.test(rotulo);
    }
  
    window.addEventListener('click', function (e) {
      if (estado.liberado) return;
      var alvo = e.target.closest && e.target.closest("button, a, input[type='submit'], input[type='button']");
      if (!ehConfirmar(alvo)) return;
      if (!pixSelecionado()) return; // cartão e boleto seguem o fluxo deles
  
      e.preventDefault();
      e.stopImmediatePropagation();
      estado.botaoOriginal = alvo;
      abrir();
    }, true);
  })();