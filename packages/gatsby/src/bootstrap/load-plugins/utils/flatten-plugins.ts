import { IPluginInfo } from "../types"




export const flattenPlugins = (
  plugins: Array<IPluginInfo>
): Array<IPluginInfo> => {
  const flattened: Array<IPluginInfo> = []
  const extractPlugins = (plugin: IPluginInfo): void => {
    if (plugin.subPluginPaths) {
      for (const subPluginPath of plugin.subPluginPaths) {
        
        
        
        
        const segments = subPluginPath.split(`.`)
        let roots: Array<any> = [plugin.pluginOptions]
        for (const segment of segments) {
          if (segment === `[]`) {
            roots = roots.flat()
          } else {
            roots = roots.map(root => root[segment])
          }
        }
        roots = roots.flat()

        roots.forEach(subPlugin => {
          flattened.push(subPlugin)
          extractPlugins(subPlugin)
        })
      }
    }
  }

  plugins.forEach(plugin => {
    flattened.push(plugin)
    extractPlugins(plugin)
  })

  return flattened
}
