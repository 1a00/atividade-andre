const formulario = document.getElementById("formulario");
const campoCep = document.getElementById("cep");
const botao = document.getElementById("botao");
const mensagem = document.getElementById("mensagem");
const resultado = document.getElementById("resultado");

function exibirMensagem(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = tipo;
}

function exibirEndereco(endereco) {
  for (const campo of ["cep", "logradouro", "bairro", "cidade", "estado"]) {
    // Alguns CEPs (cidades pequenas) não têm logradouro nem bairro
    document.getElementById(`res-${campo}`).textContent =
      endereco[campo] || "Não informado";
  }
  resultado.hidden = false;
}

async function consultarCep(evento) {
  evento.preventDefault();

  const cep = campoCep.value.trim();
  resultado.hidden = true;

  if (!cep) {
    exibirMensagem("Preencha o campo CEP.", "erro");
    return;
  }

  botao.disabled = true;
  exibirMensagem("Carregando...", "carregando");

  try {
    const response = await fetch(`/api/cep/${encodeURIComponent(cep)}`);
    const dados = await response.json();

    if (!response.ok) {
      exibirMensagem(dados.erro, "erro");
      return;
    }

    exibirEndereco(dados);
    exibirMensagem("Endereço encontrado", "sucesso");
  } catch (erro) {
    exibirMensagem("Falha na conexão com o servidor. Tente novamente.", "erro");
  } finally {
    botao.disabled = false;
  }
}

formulario.addEventListener("submit", consultarCep);
