import { Namer } from "@parcel/plugin"
import { FilePath, Namer as NamerOpts } from "@parcel/types"
import defaultNamer from "@parcel/namer-default"
import * as path from "path"
import { slash } from "gatsby-core-utils"

const CONFIG = Symbol.for(`parcel-plugin-config`)
const defaultNamerOpts = defaultNamer[CONFIG] as NamerOpts<unknown>

export default new Namer({
  async name(opts): Promise<FilePath | null | undefined> {
    
    
    
    
    
    
    

    const relativePathFromDefaultNamer = await defaultNamerOpts.name(opts)
    if (relativePathFromDefaultNamer) {
      const mainEntry = opts.bundle.getMainEntry()
      if (!mainEntry) {
        return null
      }

      
      
      
      const root = slash(process.cwd())

      const sourceRelativeToRoot = path.posix.relative(
        root,
        slash(path.dirname(mainEntry.filePath))
      )

      
      
      
      const newPath = path.posix.join(
        sourceRelativeToRoot,
        path.basename(relativePathFromDefaultNamer)
      )

      return newPath
    }

    return null
  },
})
