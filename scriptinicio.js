const formNewsletter = document.getElementById('form-newsletter');

formNewsletter.addEventListener('submit', (e) => {
  e.preventDefault();                       // impede a página de recarregar
  const input = formNewsletter.querySelector('input');
  const botao = formNewsletter.querySelector('button');

  botao.textContent = 'Inscrito! ✓';
  botao.disabled = true;
  input.value = '';
});