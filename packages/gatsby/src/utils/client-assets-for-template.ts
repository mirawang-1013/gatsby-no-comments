import * as path from "path"
import * as fs from "fs-extra"


const { join } = path.posix

export interface IScriptsAndStyles {
  scripts: Array<any>
  styles: Array<any>
  reversedStyles: Array<any>
  reversedScripts: Array<any>
}

interface IChunk {
  name: string
  rel: string
  content?: string
  shouldGenerateLink?: boolean
}

const inlineCssPromiseCache = new Map<string, Promise<string>>()

export async function readWebpackStats(publicDir: string): Promise<any> {
  const filePath = join(publicDir, `webpack.stats.json`)
  const rawPageData = await fs.readFile(filePath, `utf-8`)

  return JSON.parse(rawPageData)
}

export async function getScriptsAndStylesForTemplate(
  componentChunkName,
  webpackStats
): Promise<IScriptsAndStyles> {
  const uniqScripts = new Map<string, IChunk>()
  const uniqStyles = new Map<string, IChunk>()

  
  function handleAsset(
    name: string,
    rel: string,
    shouldGenerateLink: boolean = false
  ): void {
    let uniqueAssetsMap: Map<string, IChunk> | undefined

    
    if (name.endsWith(`.js`)) {
      uniqueAssetsMap = uniqScripts
    } else if (name.endsWith(`.css`)) {
      uniqueAssetsMap = uniqStyles
    }

    if (uniqueAssetsMap) {
      const existingAsset = uniqueAssetsMap.get(name)

      if (
        existingAsset &&
        rel === `preload` &&
        existingAsset.rel !== `preload`
      ) {
        
        
        existingAsset.rel = `preload`
      } else if (!existingAsset) {
        uniqueAssetsMap.set(name, { name, rel, shouldGenerateLink })
      }
    }
  }

  
  for (const chunkName of [`app`, componentChunkName]) {
    let assets = webpackStats.assetsByChunkName[chunkName]

    if (!assets) {
      continue
    }

    
    if (chunkName !== `app`) {
      assets = assets.filter(asset => !asset.endsWith(`.js`))
    }

    for (const asset of assets) {
      if (asset === `/`) {
        continue
      }

      handleAsset(asset, `preload`)
    }

    
    
    
    
    
    
    
    
    
    
    
    

    const childAssets = webpackStats.childAssetsByChunkName[chunkName]
    if (!childAssets) {
      continue
    }

    for (let [rel, assets] of Object.entries(childAssets)) {
      
      if (chunkName !== `app`) {
        
        assets = assets.filter(asset => !asset.endsWith(`.js`))
      }

      
      for (const asset of assets) {
        
        const shouldGenerateLink = chunkName == `app` ? true : false
        handleAsset(asset, rel, shouldGenerateLink)
      }
    }
  }

  
  const scripts: Array<IChunk> = []
  for (const scriptAsset of uniqScripts.values()) {
    if (scriptAsset.rel === `preload`) {
      
      scripts.unshift(scriptAsset)
    } else {
      scripts.push(scriptAsset)
    }
  }

  
  const styles: Array<IChunk> = []
  for (const styleAsset of uniqStyles.values()) {
    if (styleAsset.rel !== `prefetch`) {
      let getInlineCssPromise = inlineCssPromiseCache.get(styleAsset.name)
      if (!getInlineCssPromise) {
        getInlineCssPromise = fs.readFile(
          join(process.cwd(), `public`, styleAsset.name),
          `utf-8`
        )

        inlineCssPromiseCache.set(
          styleAsset.name,
          getInlineCssPromise as Promise<string>
        )
      }

      styleAsset.content = await getInlineCssPromise
    }

    if (styleAsset.rel === `preload`) {
      
      styles.unshift(styleAsset)
    } else {
      styles.push(styleAsset)
    }
  }

  return {
    scripts,
    styles,
    reversedStyles: styles.slice(0).reverse(),
    reversedScripts: scripts.slice(0).reverse(),
  }
}

export function clearCache(): void {}
