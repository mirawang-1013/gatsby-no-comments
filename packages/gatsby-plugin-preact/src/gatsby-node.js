const PreactRefreshPlugin = require(`@prefresh/webpack`)

const FRAMEWORK_BUNDLES_PREACT = [
  `preact`,
  `react`,
  `react-dom`,
  `scheduler`,
  `prop-types`,
]


const FRAMEWORK_BUNDLES_REGEX_PREACT = new RegExp(
  `(?<!node_modules.*)[\\\\/]node_modules[\\\\/](${FRAMEWORK_BUNDLES_PREACT.join(
    `|`
  )})[\\\\/]`
)

export function onCreateBabelConfig({ actions, stage }) {
  if (stage === `develop`) {
    
    
    actions.setBabelPlugin({
      name: `@prefresh/babel-plugin`,
      stage,
    })
  }
}

export function onCreateWebpackConfig({ stage, actions, getConfig }) {
  const webpackPlugins = []
  const webpackConfig = getConfig()

  if (webpackConfig.resolve?.alias) {
    delete webpackConfig.resolve.alias.react
    delete webpackConfig.resolve.alias[`react-dom`]
  }

  if (stage === `develop`) {
    webpackPlugins.push(
      new PreactRefreshPlugin({
        overlay: {
          module: require.resolve(`gatsby/dist/utils/fast-refresh-module`),
        },
      })
    )

    
    webpackConfig.plugins = webpackConfig.plugins.filter(
      plugin => plugin.constructor.name !== `ReactRefreshPlugin`
    )

    
    webpackConfig.entry.commons.unshift(
      `@gatsbyjs/webpack-hot-middleware/client`
    )
  }

  
  if (stage === `build-javascript` || stage === `develop`) {
    if (
      webpackConfig?.optimization?.splitChunks?.cacheGroups?.framework?.test
    ) {
      
      webpackConfig.optimization.splitChunks.cacheGroups.framework.test =
        FRAMEWORK_BUNDLES_REGEX_PREACT
    }
  }

  actions.replaceWebpackConfig(webpackConfig)

  actions.setWebpackConfig({
    resolve: {
      alias: {
        react: `preact/compat`,
        "react-dom/test-utils": `preact/test-utils`,
        "react-dom": `preact/compat`,
        "react/jsx-runtime": `preact/jsx-runtime`,
      },
    },
    plugins: webpackPlugins,
  })
}
