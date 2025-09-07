import type { GatsbyNodeApiHelpers } from "~/utils/gatsby-types"
import type { Step } from "./../utils/run-steps"
import type { IPluginOptions } from "~/models/gatsby-api"

let storedAuthSettings: IPluginOptions["auth"] | undefined

export const hideAuthPluginOptions: Step = async (
  _helpers: GatsbyNodeApiHelpers,
  pluginOptions: IPluginOptions
): Promise<void> => {
  
  storedAuthSettings = pluginOptions.auth

  
  
  delete pluginOptions.auth
}

export const restoreAuthPluginOptions: Step = async (
  _helpers: GatsbyNodeApiHelpers,
  pluginOptions: IPluginOptions
): Promise<void> => {
  if (storedAuthSettings) {
    
    
    pluginOptions.auth = storedAuthSettings
  }
}
