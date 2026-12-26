// Pronto: anota quantos testes falharam em cada versão quebrada. O relatório comum do Jest não separa por projeto.
const { writeFileSync } = require("node:fs");
module.exports = class Relator {
  constructor(_config, { arquivo }) { this.arquivo = arquivo; this.conta = {}; }
  onTestResult(_teste, r) {
    const c = (this.conta[r.displayName?.name] ??= { falhas: [], erros: [] });
    for (const t of r.testResults) if (t.status === "failed") c.falhas.push(t.fullName);
    if (r.testExecError) c.erros.push(String(r.testExecError.message ?? r.testExecError));
  }
  onRunComplete() { writeFileSync(this.arquivo, JSON.stringify(this.conta)); }
};
