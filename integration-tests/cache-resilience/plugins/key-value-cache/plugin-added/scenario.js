const PLUGIN_NAME = `key-value-cache/plugin-added/gatsby-cache`
const plugins = [PLUGIN_NAME]

const config = [
  {
    runs: [2],
    plugins,
  },
]

const persistedKeyValueStoreTest = ({
  postBuildStateFromFirstRun,
  preBootstrapStateFromSecondRun,
  postBuildStateFromSecondRun,
}) => {
  
  expect(postBuildStateFromFirstRun[PLUGIN_NAME].length).toEqual(0)

  
  expect(preBootstrapStateFromSecondRun[PLUGIN_NAME].length).toEqual(0)

  
  expect(postBuildStateFromSecondRun[PLUGIN_NAME].length).toEqual(1)
}

module.exports = {
  config,
  plugins,
  persistedKeyValueStoreTest,
}
