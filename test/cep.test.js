// Testes da Parte 3. O ViaCEP é simulado para que os testes não dependam da internet.
const { test, before, after, afterEach } = require("node:test");
const assert = require("node:assert");
const app = require("../app");

const fetchReal = global.fetch;
let servidor;
let base;

before((t, done) => {
  servidor = app.listen(0, () => {
    base = `http://127.0.0.1:${servidor.address().port}`;
    done();
  });
});
after(() => servidor.close());
afterEach(() => { global.fetch = fetchReal; });

function simularViaCep(implementacao) {
  global.fetch = (url, opcoes) =>
    String(url).startsWith(base) ? fetchReal(url, opcoes) : implementacao(url, opcoes);
}

const respostaViaCep = {
  cep: "01001-000", logradouro: "Praça da Sé", complemento: "lado ímpar",
  bairro: "Sé", localidade: "São Paulo", uf: "SP", ibge: "3550308"
};
const esperado = {
  cep: "01001-000", logradouro: "Praça da Sé", bairro: "Sé",
  cidade: "São Paulo", estado: "SP"
};

async function consultar(caminho) {
  const response = await fetch(`${base}${caminho}`);
  return { status: response.status, corpo: await response.json() };
}

for (const [nome, cep] of [["CEP válido", "01001000"], ["CEP com hífen", "01001-000"]]) {
  test(nome, async () => {
    simularViaCep(async () => Response.json(respostaViaCep));
    const { status, corpo } = await consultar(`/api/cep/${cep}`);
    assert.strictEqual(status, 200);
    assert.deepStrictEqual(corpo, esperado);
  });
}

for (const [nome, caminho] of [
  ["CEP incompleto", "/api/cep/01001"],
  ["CEP com letras", "/api/cep/01001abc"],
  ["Campo vazio", "/api/cep/"]
]) {
  test(nome, async () => {
    const { status } = await consultar(caminho);
    assert.strictEqual(status, 400);
  });
}

test("CEP inexistente", async () => {
  simularViaCep(async () => Response.json({ erro: "true" }));
  assert.strictEqual((await consultar("/api/cep/99999999")).status, 404);
});

test("Erro HTTP no ViaCEP", async () => {
  simularViaCep(async () => new Response("erro", { status: 500 }));
  assert.strictEqual((await consultar("/api/cep/01001000")).status, 502);
});

test("Falha na conexão", async () => {
  simularViaCep(async () => { throw new TypeError("fetch failed"); });
  assert.strictEqual((await consultar("/api/cep/01001000")).status, 503);
});

test("Timeout", async () => {
  // Nunca responde: só termina quando o limite de 5 segundos aborta a requisição
  simularViaCep((url, { signal }) => new Promise((resolve, reject) => {
    const espera = setTimeout(resolve, 10000);
    signal.addEventListener("abort", () => {
      clearTimeout(espera);
      reject(signal.reason);
    });
  }));
  assert.strictEqual((await consultar("/api/cep/01001000")).status, 504);
});
