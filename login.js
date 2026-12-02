const form = document.querySelector('.login-form');

if (form) {
  const campoEmail = form.querySelector('#email');
  const campoSenha = form.querySelector('#senha');
  const caixaErro = document.getElementById('login-erro');

  // Conta de teste. Troque por uma consulta ao seu servidor quando tiver um.
  const CONTA_TESTE = {
    email: 'cliente@estilofashion.com.br',
    senha: '123456'
  };

  const emailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor);

  function mostrarErro(mensagem, camposComErro) {
    caixaErro.textContent = mensagem;
    caixaErro.hidden = false;

    [campoEmail, campoSenha].forEach((campo) => {
      campo.setAttribute('aria-invalid', camposComErro.includes(campo) ? 'true' : 'false');
    });

    camposComErro[0].focus();
  }

  function limparErro() {
    caixaErro.hidden = true;
    caixaErro.textContent = '';
    campoEmail.removeAttribute('aria-invalid');
    campoSenha.removeAttribute('aria-invalid');
  }

  // some com o erro assim que a pessoa volta a digitar
  campoEmail.addEventListener('input', limparErro);
  campoSenha.addEventListener('input', limparErro);

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const email = campoEmail.value.trim();
    const senha = campoSenha.value;

    if (!email) {
      mostrarErro('Informe seu e-mail.', [campoEmail]);
      return;
    }

    if (!emailValido(email)) {
      mostrarErro('E-mail inválido. Confira se digitou corretamente.', [campoEmail]);
      return;
    }

    if (!senha) {
      mostrarErro('Informe sua senha.', [campoSenha]);
      return;
    }

    if (email.toLowerCase() !== CONTA_TESTE.email || senha !== CONTA_TESTE.senha) {
      mostrarErro('E-mail ou senha incorretos.', [campoEmail, campoSenha]);
      return;
    }

    // login correto
    limparErro();
    window.location.href = 'indexinicio.html';
  });
}