import { createNodeId } from "../../../utils/create-node-id"
import { IPluginRefObject } from "../types"


export const createPluginId = (
  name: string,
  pluginObject: IPluginRefObject | null = null
): string =>
  createNodeId(
    name + (pluginObject ? JSON.stringify(pluginObject.options) : ``),
    `Plugin`
  )
