const { GuessPlugin } = require(`guess-webpack`)

let guessPlugin
let jwt

exports.onPreInit = (_, pluginOptions) => {
  jwt = pluginOptions.jwt

  
  delete pluginOptions.jwt
}

exports.onPreBootstrap = (_, pluginOptions) => {
  const { GAViewID, reportProvider } = pluginOptions
  let { period } = pluginOptions

  if (period) {
    period.startDate = new Date(period.startDate)
    period.endDate = new Date(period.endDate)
  } else {
    const startDate = new Date()
    
    startDate.setDate(startDate.getDate() - 365)
    period = {
      startDate,
      endDate: new Date(),
    }
  }

  guessPlugin = new GuessPlugin({
    
    GA: GAViewID,

    jwt: jwt,

    reportProvider: reportProvider,

    
    
    runtime: {
      delegate: true,
    },

    
    
    
    routeProvider: false,

    
    
    period,
  })
}

exports.onCreateWebpackConfig = ({ actions }) => {
  actions.setWebpackConfig({
    plugins: [guessPlugin],
  })
}
