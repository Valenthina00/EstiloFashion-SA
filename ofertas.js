(function () {
    // Data final da promoção (ano-mês-dia). Edite aqui quando mudar a campanha.
    var FIM = new Date('2026-12-31T23:59:59');
  
    var el = document.getElementById('ofertas-tempo');
    if (!el) return;
  
    function atualizar() {
      var resto = FIM - new Date();
  
      if (resto <= 0) {
        el.textContent = 'Ofertas encerradas';
        return false;
      }
  
      var dias = Math.floor(resto / 86400000);
      var horas = Math.floor((resto % 86400000) / 3600000);
      var min = Math.floor((resto % 3600000) / 60000);
  
      el.textContent = 'Termina em ' + dias + 'd ' + horas + 'h ' + min + 'min';
      return true;
    }
  
    atualizar();
    var timer = setInterval(function () {
      if (!atualizar()) clearInterval(timer);
    }, 60000);
  })();