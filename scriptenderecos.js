(function () {
    var CHAVE_LISTA = "estilo_enderecos";               // lista desta página
    var CHAVE_REMOVIDOS = "estilo_enderecos_removidos"; // endereços importados que você removeu/editou
    var editandoId = null;
  
    function $(id) { return document.getElementById(id); }
  
    function esc(s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
  
    function lerJSON(armazem, chave, padrao) {
      try {
        var v = JSON.parse(armazem.getItem(chave));
        return v == null ? padrao : v;
      } catch (e) { return padrao; }
    }
  
    /* ---------- guardar a lista desta página ---------- */
    function lerLista() {
      var v = lerJSON(localStorage, CHAVE_LISTA, []);
      return Array.isArray(v) ? v : [];
    }
    function guardar(lista) {
      try { localStorage.setItem(CHAVE_LISTA, JSON.stringify(lista)); } catch (e) {}
    }
    function lerRemovidos() {
      var v = lerJSON(localStorage, CHAVE_REMOVIDOS, []);
      return Array.isArray(v) ? v : [];
    }
    function marcarRemovido(item) {
      var r = lerRemovidos();
      var k = chaveDe(item);
      if (r.indexOf(k) < 0) {
        r.push(k);
        try { localStorage.setItem(CHAVE_REMOVIDOS, JSON.stringify(r)); } catch (e) {}
      }
    }
  
    // identifica um endereço pelo CEP + número + complemento (para não duplicar)
    function chaveDe(p) {
      return String(p.cep || "").replace(/\D/g, "") + "|" +
             String(p.num || "").trim().toLowerCase() + "|" +
             String(p.comp || "").trim().toLowerCase();
    }
  
    // garante exatamente um endereço principal (se houver algum)
    function ajustarPrincipal(lista) {
      if (!lista.length) return lista;
      var achou = false;
      lista.forEach(function (p) {
        if (p.principal && !achou) achou = true;
        else p.principal = false;
      });
      if (!achou) lista[0].principal = true;
      return lista;
    }
  
    function novoId() {
      return "end-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }
  
    /* ---------- procurar endereços já salvos por outras páginas (ex.: pedidos) ---------- */
    function semAcento(s) {
      return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
  
    // pega o primeiro valor de texto cujo nome do campo bate com um dos nomes da lista
    function pegar(obj, nomes) {
      var chaves = Object.keys(obj);
      for (var i = 0; i < nomes.length; i++) {
        for (var j = 0; j < chaves.length; j++) {
          var nomeCampo = semAcento(chaves[j]).toLowerCase().replace(/[^a-z]/g, "");
          if (nomeCampo === nomes[i]) {
            var v = obj[chaves[j]];
            if (v != null && typeof v !== "object" && String(v).trim() !== "") return String(v).trim();
          }
        }
      }
      return "";
    }
  
    // transforma um objeto qualquer no formato desta página (ou null se não parecer um endereço)
    function normalizar(o) {
      var cep = pegar(o, ["cep", "codigopostal", "zip"]).replace(/\D/g, "");
      var rua = pegar(o, ["rua", "logradouro", "endereco", "street", "address"]);
      if (cep.length !== 8 || !rua) return null;
  
      var uf = pegar(o, ["uf", "estado", "state"]);
      return {
        rotulo: pegar(o, ["rotulo", "apelido", "label", "titulo"]),
        cep: cep.slice(0, 5) + "-" + cep.slice(5),
        rua: rua,
        num: pegar(o, ["numero", "num", "number"]),
        comp: pegar(o, ["complemento", "comp", "complement"]),
        bairro: pegar(o, ["bairro", "neighborhood", "district"]),
        cidade: pegar(o, ["cidade", "localidade", "city"]),
        uf: uf.length === 2 ? uf.toUpperCase() : uf,
        dest: pegar(o, ["dest", "destinatario", "nomecompleto", "nome", "name", "recebedor", "quemvaireceber"]),
        principal: !!o.principal
      };
    }
  
    // procura dentro de qualquer JSON (listas, objetos dentro de objetos)
    function achar(valor, saida, prof) {
      if (prof > 4 || valor == null || typeof valor !== "object") return;
      if (Array.isArray(valor)) {
        valor.forEach(function (v) { achar(v, saida, prof + 1); });
        return;
      }
      var n = normalizar(valor);
      if (n) { saida.push(n); return; }
      Object.keys(valor).forEach(function (k) { achar(valor[k], saida, prof + 1); });
    }
  
    var IGNORAR = /^(estilo_enderecos|estilo_enderecos_removidos)$/;
  
    function descobrir() {
      var saida = [];
      [localStorage, sessionStorage].forEach(function (arm) {
        try {
          for (var i = 0; i < arm.length; i++) {
            var k = arm.key(i);
            if (IGNORAR.test(k)) continue;
            var v;
            try { v = JSON.parse(arm.getItem(k)); } catch (e) { continue; }
            achar(v, saida, 0);
          }
        } catch (e) {}
      });
      return saida;
    }
  
    // traz para a lista os endereços novos que existirem em outras páginas
    function sincronizar() {
      var lista = lerLista();
      var conhecidas = {};
      lista.forEach(function (p) { conhecidas[chaveDe(p)] = true; });
      var removidos = lerRemovidos();
      var mudou = false;
  
      descobrir().forEach(function (p) {
        var k = chaveDe(p);
        if (conhecidas[k] || removidos.indexOf(k) >= 0) return;
        p.id = novoId();
        lista.push(p);
        conhecidas[k] = true;
        mudou = true;
      });
  
      if (mudou) guardar(ajustarPrincipal(lista));
      return lista;
    }
  
    // para usar em outras páginas (ex.: finalizar pedido): Enderecos.principal()
    window.Enderecos = {
      ler: function () { return sincronizar(); },
      principal: function () {
        var l = sincronizar();
        for (var i = 0; i < l.length; i++) if (l[i].principal) return l[i];
        return l[0] || null;
      }
    };
  
    /* ---------- campos ---------- */
    var f = {
      rotulo: $("ed-rotulo"), cep: $("ed-cep"), rua: $("ed-rua"), num: $("ed-num"),
      comp: $("ed-comp"), bairro: $("ed-bairro"), cidade: $("ed-cidade"), uf: $("ed-uf"),
      dest: $("ed-dest"), principal: $("ed-principal")
    };
  
    function marcar(idCampo, ok) {
      $(idCampo).classList.toggle("erro", !ok);
      return ok;
    }
  
    function limparErros() {
      ["c-cep", "c-rua", "c-num", "c-bairro", "c-cidade", "c-uf", "c-dest"].forEach(function (id) {
        $(id).classList.remove("erro");
      });
    }
  
    function limparFormulario() {
      ["rotulo", "cep", "rua", "num", "comp", "bairro", "cidade", "uf", "dest"].forEach(function (k) { f[k].value = ""; });
      f.principal.checked = false;
      $("ed-cep-status").textContent = "";
      limparErros();
      editandoId = null;
      $("ed-titulo").textContent = "Novo endereço";
      $("ed-salvar").textContent = "Salvar endereço";
      $("ed-cancelar").hidden = true;
    }
  
    function avisar(texto) {
      var el = $("ed-aviso");
      el.textContent = texto;
      if (texto) setTimeout(function () { if (el.textContent === texto) el.textContent = ""; }, 3500);
    }
  
    /* ---------- lista na tela ---------- */
    var PINO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  
    function desenhar() {
      var lista = sincronizar().slice().sort(function (a, b) { return (b.principal ? 1 : 0) - (a.principal ? 1 : 0); });
      var alvo = $("ed-lista");
  
      if (!lista.length) {
        alvo.innerHTML =
          '<div class="ed-vazio">' +
            '<div class="ed-vazio-circulo">' + PINO + '</div>' +
            '<h3>Nenhum endereço cadastrado</h3>' +
            '<p>Preencha o formulário ao lado para salvar o seu primeiro endereço.</p>' +
          '</div>';
        return;
      }
  
      alvo.innerHTML = lista.map(function (p) {
        var linhaRua = esc(p.rua) + (p.num ? ', ' + esc(p.num) : '') + (p.comp ? ' · ' + esc(p.comp) : '');
        var linhaCidade = [p.bairro, p.cidade].filter(Boolean).map(esc).join(' · ') + (p.uf ? ' – ' + esc(p.uf) : '');
        return '<article class="ed-card' + (p.principal ? " sel" : "") + '">' +
          '<div class="ed-topo">' + PINO +
            '<span class="ed-rot">' + esc(p.rotulo || "Endereço") + '</span>' +
            (p.principal ? '<span class="ed-pri">Principal</span>' : '') +
          '</div>' +
          (p.dest ? '<p><strong>' + esc(p.dest) + '</strong></p>' : '') +
          '<p>' + linhaRua + '</p>' +
          '<p>' + linhaCidade + '</p>' +
          '<p>CEP ' + esc(p.cep) + '</p>' +
          '<div class="ed-acoes">' +
            '<button type="button" class="ed-bt" data-acao="editar" data-id="' + esc(p.id) + '">Editar</button>' +
            (p.principal ? '' : '<button type="button" class="ed-bt sec" data-acao="principal" data-id="' + esc(p.id) + '">Definir como principal</button>') +
            '<button type="button" class="ed-bt sec" data-acao="remover" data-id="' + esc(p.id) + '">Remover</button>' +
          '</div>' +
        '</article>';
      }).join("");
    }
  
    $("ed-lista").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-acao]");
      if (!b) return;
      var id = b.dataset.id;
      var lista = lerLista();
      var item = lista.filter(function (p) { return p.id === id; })[0];
      if (!item) return;
  
      if (b.dataset.acao === "principal") {
        lista.forEach(function (p) { p.principal = p.id === id; });
        guardar(lista);
        desenhar();
      }
  
      if (b.dataset.acao === "remover") {
        if (!window.confirm("Remover este endereço?")) return;
        marcarRemovido(item); // se veio de outra página, não volta sozinho
        lista = lista.filter(function (p) { return p.id !== id; });
        guardar(ajustarPrincipal(lista));
        if (editandoId === id) limparFormulario();
        desenhar();
      }
  
      if (b.dataset.acao === "editar") {
        editandoId = id;
        f.rotulo.value = item.rotulo || "";
        f.cep.value = item.cep || "";
        f.rua.value = item.rua || "";
        f.num.value = item.num || "";
        f.comp.value = item.comp || "";
        f.bairro.value = item.bairro || "";
        f.cidade.value = item.cidade || "";
        f.uf.value = item.uf || "";
        f.dest.value = item.dest || "";
        f.principal.checked = !!item.principal;
        limparErros();
        $("ed-titulo").textContent = "Editar endereço";
        $("ed-salvar").textContent = "Salvar alterações";
        $("ed-cancelar").hidden = false;
        $("ed-titulo").scrollIntoView({ behavior: "smooth", block: "center" });
        f.rua.focus();
      }
    });
  
    $("ed-cancelar").addEventListener("click", limparFormulario);
  
    /* ---------- CEP: máscara e preenchimento automático ---------- */
    f.cep.addEventListener("input", function () {
      var n = this.value.replace(/\D/g, "").slice(0, 8);
      this.value = n.length > 5 ? n.slice(0, 5) + "-" + n.slice(5) : n;
      if (n.length === 8) buscarCep(n);
      else $("ed-cep-status").textContent = "";
    });
  
    function buscarCep(cep) {
      var status = $("ed-cep-status");
      status.textContent = "Buscando endereço...";
      fetch("https://viacep.com.br/ws/" + cep + "/json/")
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.erro) {
            status.textContent = "CEP não encontrado. Preencha os campos manualmente.";
            return;
          }
          if (d.logradouro) f.rua.value = d.logradouro;
          if (d.bairro) f.bairro.value = d.bairro;
          if (d.localidade) f.cidade.value = d.localidade;
          if (d.uf) f.uf.value = d.uf;
          status.textContent = "";
          f.num.focus();
        })
        .catch(function () {
          status.textContent = "Não foi possível buscar o CEP agora. Preencha os campos manualmente.";
        });
    }
  
    f.uf.addEventListener("input", function () {
      this.value = this.value.replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 2);
    });
  
    /* ---------- salvar ---------- */
    $("ed-form").addEventListener("submit", function (e) {
      e.preventDefault();
  
      var cepNum = f.cep.value.replace(/\D/g, "");
      var ok = true;
      ok = marcar("c-cep", cepNum.length === 8) && ok;
      ok = marcar("c-rua", f.rua.value.trim().length > 1) && ok;
      ok = marcar("c-num", f.num.value.trim().length > 0) && ok;
      ok = marcar("c-bairro", f.bairro.value.trim().length > 1) && ok;
      ok = marcar("c-cidade", f.cidade.value.trim().length > 1) && ok;
      ok = marcar("c-uf", /^[A-Z]{2}$/.test(f.uf.value.trim())) && ok;
      ok = marcar("c-dest", f.dest.value.trim().length > 1) && ok;
      if (!ok) return;
  
      var dados = {
        rotulo: f.rotulo.value.trim(),
        cep: cepNum.slice(0, 5) + "-" + cepNum.slice(5),
        rua: f.rua.value.trim(),
        num: f.num.value.trim(),
        comp: f.comp.value.trim(),
        bairro: f.bairro.value.trim(),
        cidade: f.cidade.value.trim(),
        uf: f.uf.value.trim(),
        dest: f.dest.value.trim(),
        principal: f.principal.checked
      };
  
      var lista = lerLista();
      var idAtual;
  
      if (editandoId) {
        idAtual = editandoId;
        lista = lista.map(function (p) {
          if (p.id !== editandoId) return p;
          var novo = Object.assign({}, p, dados);
          // se o endereço mudou, o original (que pode ter vindo de outra página) não deve reaparecer
          if (chaveDe(p) !== chaveDe(novo)) marcarRemovido(p);
          return novo;
        });
      } else {
        dados.id = novoId();
        idAtual = dados.id;
        lista.push(dados);
      }
  
      // se este foi marcado como principal, os outros deixam de ser
      if (dados.principal) lista.forEach(function (p) { p.principal = p.id === idAtual; });
  
      guardar(ajustarPrincipal(lista));
      var foiEdicao = !!editandoId;
      limparFormulario();
      desenhar();
      avisar(foiEdicao ? "Endereço atualizado." : "Endereço salvo.");
    });
  
    // se você cadastrar em outra aba (ex.: pedidos) e voltar para esta, a lista se atualiza
    window.addEventListener("focus", desenhar);
    window.addEventListener("pageshow", desenhar);
    window.addEventListener("storage", desenhar);
  
    desenhar();
  })();