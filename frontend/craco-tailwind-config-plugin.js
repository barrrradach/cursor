const tailwindConfig = require('./tailwind.config.js');

module.exports = {
  overrideWebpackConfig: ({ webpackConfig }) => {
    // Remove the existing TailwindCSS plugin if it's there
    const tailwindPluginIndex = webpackConfig.plugins.findIndex(
      (plugin) => plugin.constructor.name === 'TailwindCSSWebpackPlugin'
    );

    if (tailwindPluginIndex !== -1) {
      webpackConfig.plugins.splice(tailwindPluginIndex, 1);
    }

    // Add TailwindCSS with the custom config
    webpackConfig.plugins.push(new (require('tailwindcss/lib/TailwindCSSWebpackPlugin'))({
      config: tailwindConfig,
    }));

    return webpackConfig;
  },
};