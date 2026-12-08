(function () {
    // ===== CONFIGURAÇÃO =====
    var CHAVE_CARRINHO = 'estilo-fashion-carrinho';
    var CHAVE_MENSAGENS = 'mensagensSuporteEstilo';
    var WHATSAPP = '5547999999999'; // troque pelo número da loja (55 + DDD + número)
    var TEXTO_WHATSAPP = 'Olá! Preciso de ajuda com a Estilo Fashion.';
  
    // ===== AUXILIARES =====
    function $(id) { return document.getElementById(id); }
  
    function lerLS(chave, padrao) {
      try {
        var v = JSON.parse(localStorage.getItem(chave));
        return v == null ? padrao : v;
      } catch (e) { return padrao; }
    }
    function gravarLS(chave, valor) {
      try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
    }
  
    // ===== CONTADOR DA SACOLA =====
    var carrinho = lerLS(CHAVE_CARRINHO, []);
    var qtd = Array.isArray(carrinho)
      ? carrinho.reduce(function (s, i) { return s + (i.qtd || 0); }, 0) : 0;
    var cont = $('contador');
    if (cont) { cont.textContent = qtd; cont.hidden = qtd === 0; }
  
    // ===== WHATSAPP =====
    var zap = $('s-whatsapp');
    if (zap) {
      zap.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(TEXTO_WHATSAPP);
    }
  
    // ===== PERGUNTAS FREQUENTES: abre uma por vez =====
    var perguntas = document.querySelectorAll('.s-faq details');
    perguntas.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (!d.open) return;
        perguntas.forEach(function (outra) {
          if (outra !== d) outra.open = false;
        });
      });
    });
  
    // ===== FORMULÁRIO =====
    var form = $('form-suporte');
    var aviso = $('s-aviso');
  
    function mostrarAviso(texto, ok) {
      aviso.textContent = texto;
      aviso.className = 's-aviso' + (ok ? ' ok' : '');
      aviso.hidden = false;
    }
  
    function marcarErro(campo, erro) {
      campo.closest('.s-campo').classList.toggle('erro', erro);
    }
  
    function emailValido(v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    }
  
    if (form) {
      // tira o destaque de erro quando a pessoa volta a digitar
      form.addEventListener('input', function (e) {
        if (e.target.closest('.s-campo')) marcarErro(e.target, false);
      });
  
      form.addEventListener('submit', function (e) {
        e.preventDefault();
  
        var nome = $('s-nome');
        var email = $('s-email');
        var assunto = $('s-assunto');
        var msg = $('s-msg');
  
        var okNome = nome.value.trim().length >= 2;
        var okEmail = emailValido(email.value.trim());
        var okMsg = msg.value.trim().length >= 10;
  
        marcarErro(nome, !okNome);
        marcarErro(email, !okEmail);
        marcarErro(msg, !okMsg);
  
        if (!okNome || !okEmail || !okMsg) {
          mostrarAviso(
            !okNome ? 'Informe o seu nome.' :
            !okEmail ? 'Digite um e-mail válido.' :
            'Conte um pouco mais na mensagem (mínimo de 10 letras).',
            false
          );
          return;
        }
  
        // guarda a mensagem no navegador (simulação, sem envio real)
        var lista = lerLS(CHAVE_MENSAGENS, []);
        if (!Array.isArray(lista)) lista = [];
        lista.push({
          data: Date.now(),
          nome: nome.value.trim(),
          email: email.value.trim(),
          assunto: assunto.value,
          mensagem: msg.value.trim()
        });
        gravarLS(CHAVE_MENSAGENS, lista);
  
        form.reset();
        mostrarAviso('Mensagem enviada. Respondemos por e-mail em até 1 dia útil.', true);
      });
    }
  })();