const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// NativeWind compila as classes Tailwind para estilos nativos em tempo de build.
module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: 16,
});
