exports.onPreInit = (_, pluginOptions) => {
  
  console.log(
    `logging: "${pluginOptions.message || `default message`}" to the console`
  )
}
