
require(`@babel/register`)({
  extensions: [`.js`, `.ts`],
  configFile: require.resolve(`../../../../../babel.config.js`),
  ignore: [/node_modules/],
})
