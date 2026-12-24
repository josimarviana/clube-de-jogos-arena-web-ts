#!/usr/bin/env bash
# A pasta contracts/ é uma cópia da Arena (livro 4), no commit que está em contracts/origem.json.
# Uso: bash tests/confere-contrato.sh PASTA_DA_ARENA_NAQUELE_COMMIT
set -euo pipefail
cd "$(dirname "$0")/.."
ARENA="$1/contracts"
VERSAO=$(node -p 'require("./contracts/origem.json").versao')
grep -qx "  version: $VERSAO" contracts/openapi.yaml || { echo "origem.json diz $VERSAO, e o openapi.yaml diz outra versão"; exit 1; }
# api.ts, arena.ts e origem.json são só daqui; todo o resto tem de ser igual.
diff -r -x api.ts -x arena.ts -x origem.json "$ARENA" contracts
echo "contrato $VERSAO: igual ao da Arena"
