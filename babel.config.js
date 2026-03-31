module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // IMPORTANT: reanimated must be the last plugin
      'react-native-reanimated/plugin',
    ],
  };
};
