import { IGatsbyState, IEnableStatefulSourcePluginAction } from "../types"


export const statefulSourcePluginsReducer = (
  statefulSourcePlugins: IGatsbyState["statefulSourcePlugins"] = new Set(),
  action: IEnableStatefulSourcePluginAction
): IGatsbyState["statefulSourcePlugins"] => {
  switch (action.type) {
    case `ENABLE_STATEFUL_SOURCE_PLUGIN`: {
      statefulSourcePlugins.add(action.plugin.name)

      return statefulSourcePlugins
    }
    default:
      return statefulSourcePlugins
  }
}
