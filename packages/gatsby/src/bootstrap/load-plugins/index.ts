import reporter from "gatsby-cli/lib/reporter"
import { store } from "../../redux"
import { IGatsbyState } from "../../redux/types"
import * as nodeAPIs from "../../utils/api-node-docs"
import * as browserAPIs from "../../utils/api-browser-docs"
import ssrAPIs from "../../../cache-dir/api-ssr-docs"
import { loadInternalPlugins } from "./load-internal-plugins"
import {
  collatePluginAPIs,
  handleBadExports,
  handleMultipleReplaceRenderers,
  validateConfigPluginsOptions,
} from "./validate"
import { IFlattenedPlugin } from "./types"
import { normalizeConfig } from "./utils/normalize"
import { getAPI } from "./utils/get-api"
import { flattenPlugins } from "./utils/flatten-plugins"
import { IGatsbyConfig } from "../../internal"

export async function loadPlugins(
  rawConfig: IGatsbyConfig,
  rootDir: string
): Promise<Array<IFlattenedPlugin>> {
  
  const config = normalizeConfig(rawConfig)

  
  await validateConfigPluginsOptions(config, rootDir)

  const currentAPIs = getAPI({
    browser: browserAPIs,
    node: nodeAPIs,
    ssr: ssrAPIs,
  })

  
  const pluginInfos = loadInternalPlugins(config, rootDir)

  
  const pluginArray = flattenPlugins(pluginInfos)

  const { disablePlugins } = store.getState().program
  const pluginArrayWithoutDisabledPlugins = pluginArray.filter(plugin => {
    const disabledInfo = disablePlugins?.find(
      entry => entry.name === plugin.name
    )

    if (disabledInfo) {
      if (!process.env.GATSBY_WORKER_ID) {
        
        reporter.warn(
          `Disabling plugin "${plugin.name}":\n${disabledInfo.reasons
            .map(line => ` - ${line}`)
            .join(`\n`)}`
        )
      }
      return false
    }
    return true
  })

  
  
  let { flattenedPlugins, badExports } = await collatePluginAPIs({
    currentAPIs,
    flattenedPlugins: pluginArrayWithoutDisabledPlugins,
    rootDir,
  })

  
  await handleBadExports({ currentAPIs, badExports })

  
  flattenedPlugins = handleMultipleReplaceRenderers({
    flattenedPlugins,
  })

  
  store.dispatch({
    type: `SET_SITE_FLATTENED_PLUGINS`,
    payload: flattenedPlugins as IGatsbyState["flattenedPlugins"],
  })

  return flattenedPlugins
}
