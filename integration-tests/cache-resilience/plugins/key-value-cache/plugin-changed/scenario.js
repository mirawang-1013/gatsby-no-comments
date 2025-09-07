const PLUGIN_NAME = `key-value-cache/plugin-changed/gatsby-cache`
const plugins = [PLUGIN_NAME]

const config = [
  {
    runs: [1, 2],
    plugins,
  },
]

const persistedKeyValueStoreTest = ({
  postBuildStateFromFirstRun,
  preBootstrapStateFromSecondRun,
  postBuildStateFromSecondRun,
}) => {
  
  expect(postBuildStateFromFirstRun[PLUGIN_NAME].length).toEqual(1)

  
  expect(preBootstrapStateFromSecondRun[PLUGIN_NAME].length).toEqual(0)

  
  expect(postBuildStateFromSecondRun[PLUGIN_NAME].length).toEqual(1)

  
  expect(postBuildStateFromFirstRun[PLUGIN_NAME]).not.toEqual(
    postBuildStateFromSecondRun[PLUGIN_NAME]
  )
}

module.exports = {
  config,
  plugins,
  persistedKeyValueStoreTest,
}
