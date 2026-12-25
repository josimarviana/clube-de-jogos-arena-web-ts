// O Metro só empacota o que está em mobile/. Aqui ele aprende a olhar também as pastas que o app
// divide com o site: o contrato e o código sem tela, como as regras (aula 9) e o cliente (aula 12).
const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, "../app/src"), path.resolve(__dirname, "../contracts")];
module.exports = config;
