


module.exports = {
  sourceMaps: true,
  presets: [["babel-preset-gatsby-package", {
    keepDynamicImports: [
      `./src/utils/feedback.ts`,

      
      `./src/bootstrap/get-config-file.ts`,
      `./src/bootstrap/resolve-module-exports.ts`,
      `./src/bootstrap/load-plugins/validate.ts`,
      `./src/utils/adapter/init.ts`,
      `./src/utils/import-gatsby-plugin.ts`,
    ]
  }]],
}
