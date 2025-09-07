
require(`@babel/register`)({
  extensions: [`.js`, `.ts`],
  configFile: require.resolve(`../../../.babelrc`),
  ignore: [/node_modules/],
})
