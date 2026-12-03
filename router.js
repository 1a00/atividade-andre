const express = require("express");

const router = express.Router();
const TEMPO_LIMITE_MS = 5000;

// Requisição sem CEP
router.get("/cep", (req, res) => {
  res.status(400).json({ erro: "Informe um CEP." });
});

router.get("/cep/:cep", async (req, res) => {
  const cep = req.params.cep.replace("-", "");

  if (!/^\d{8}$/.test(cep)) {
    return res.status(400).json({
      erro: "CEP inválido. Informe exatamente 8 dígitos."
    });
  }

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS)
    });

    if (!response.ok) {
      return res.status(502).json({
        erro: `O serviço ViaCEP respondeu com erro (status ${response.status}).`
      });
    }

    const dados = await response.json();

    // O ViaCEP responde 200 com { erro: true } quando o CEP não existe
    if (dados.erro) {
      return res.status(404).json({ erro: "CEP não encontrado." });
    }

    return res.status(200).json({
      cep: dados.cep,
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      estado: dados.uf
    });
  } catch (erro) {
    console.error("Falha ao consultar o ViaCEP:", erro.message);

    if (erro.name === "TimeoutError") {
      return res.status(504).json({
        erro: "O serviço ViaCEP demorou mais de 5 segundos para responder."
      });
    }

    if (erro instanceof SyntaxError) {
      return res.status(502).json({
        erro: "O serviço ViaCEP enviou uma resposta inválida."
      });
    }

    return res.status(503).json({
      erro: "Não foi possível conectar ao serviço ViaCEP."
    });
  }
});

module.exports = router;
