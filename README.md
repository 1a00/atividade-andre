# Consulta de CEP

Projeto Prático 1 da Aula 6 (Consumo de APIs Externas), disciplina Programação Web (Back-end).

Aplicação Express que recebe um CEP, consulta a API [ViaCEP](https://viacep.com.br), trata os dados e retorna apenas CEP, logradouro, bairro, cidade e estado.

## Como executar

Requer Node.js 18 ou superior.

```bash
npm install
npm start
```

Acesse http://localhost:3000

## Endpoint

`GET /api/cep/:cep` (aceita `01001000` ou `01001-000`)

```json
{
  "cep": "01001-000",
  "logradouro": "Praça da Sé",
  "bairro": "Sé",
  "cidade": "São Paulo",
  "estado": "SP"
}
```

| Status | Situação |
|--------|----------|
| 200 | Endereço encontrado |
| 400 | CEP vazio, incompleto ou com caracteres inválidos |
| 404 | CEP inexistente |
| 502 | Erro ou resposta inválida do ViaCEP |
| 503 | Falha na conexão com o ViaCEP |
| 504 | ViaCEP demorou mais de 5 segundos |

## Testes

```bash
npm test
```

Cobrem os cenários da Parte 3: CEP válido, com hífen, incompleto, com letras, inexistente, campo vazio, falha na conexão e timeout. O ViaCEP é simulado nos testes.

## Estrutura

```
app.js          configuração do servidor
router.js       rotas da API
public/         front-end (HTML, CSS e JavaScript)
test/           testes automatizados
```
