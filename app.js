const path = require("node:path");
const express = require("express");
const router = require("./router");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use("/api", router);

// Só inicia o servidor quando executado diretamente (os testes importam o app)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

module.exports = app;
