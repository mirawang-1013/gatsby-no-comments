import fs from "fs-extra"
import chokidar from "chokidar"
import nodePath from "path"
import { store } from "../redux"


export const copyStaticDirs = (): void => {
  
  const { flattenedPlugins } = store.getState()
  
  const themesSet = flattenedPlugins.map(plugin => {
    return {
      themeDir: plugin.pluginFilepath,
      themeName: plugin.name,
    }
  })

  themesSet
    
    .map(theme => nodePath.resolve(theme.themeDir, `static`))
    
    .filter(themeStaticPath => fs.existsSync(themeStaticPath))
    
    .map(folder =>
      fs.copySync(folder, nodePath.join(process.cwd(), `public`), {
        dereference: true,
      })
    )

  const staticDir = nodePath.join(process.cwd(), `static`)
  if (!fs.existsSync(staticDir)) return undefined
  return fs.copySync(staticDir, nodePath.join(process.cwd(), `public`), {
    dereference: true,
  })
}


export const syncStaticDir = (): void => {
  const staticDir = nodePath.join(process.cwd(), `static`)
  chokidar
    .watch(staticDir)
    .on(`add`, path => {
      const relativePath = nodePath.relative(staticDir, path)
      fs.copy(path, `${process.cwd()}/public/${relativePath}`)
    })
    .on(`change`, path => {
      const relativePath = nodePath.relative(staticDir, path)
      fs.copy(path, `${process.cwd()}/public/${relativePath}`)
    })
}
