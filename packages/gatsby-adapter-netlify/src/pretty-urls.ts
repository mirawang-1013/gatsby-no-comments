import fastq from "fastq"
import fs from "fs-extra"

export function generatePrettyUrlFilePath(routePath: string): string {
  if (routePath.endsWith(`/`)) {
    return `${routePath}index.html`
  } else {
    return `${routePath}.html`
  }
}

interface IMoveTask {
  from: string
  to: string
  keepOriginalFile: boolean
}

export function normalizeDynamicRoutePath(routePath: string): string {
  return (
    routePath
      
      .replace(/:([^:/\\]+)/gm, `[$1]`)
      
      .replace(/\*([^:/\\]*)/gm, `[...$1]`)
  )
}

export function createStaticAssetsPathHandler(): {
  ensureStaticAssetPath: (
    filePath: string,
    routePath: string
  ) => { finalFilePath: string; isDynamic: boolean }
  fileMovingDone: () => Promise<void>
} {
  const moveQueue = fastq<void, IMoveTask, void>(async (task, cb) => {
    try {
      if (task.keepOriginalFile) {
        await fs.copy(task.from, task.to, { overwrite: true })
      } else {
        await fs.move(task.from, task.to, { overwrite: true })
      }
      cb(null, undefined)
    } catch (error) {
      cb(error)
    }
  }, 2)

  function ensureStaticAssetPath(
    filePath: string,
    routePath: string
  ): { finalFilePath: string; isDynamic: boolean } {
    const shouldUsePrettyUrl =
      filePath.endsWith(`.html`) && !routePath.endsWith(`.html`)

    let isDynamic = false
    
    
    if (routePath.includes(`/:`) || routePath.includes(`/*`)) {
      routePath = normalizeDynamicRoutePath(routePath)
      isDynamic = true
    }

    const finalFilePath = `public${
      shouldUsePrettyUrl ? generatePrettyUrlFilePath(routePath) : routePath
    }`

    if (finalFilePath !== filePath) {
      moveQueue.push({
        from: filePath,
        to: finalFilePath,
        
        
        keepOriginalFile:
          filePath === `public/404.html` || filePath === `public/500.html`,
      })
    }
    return {
      finalFilePath,
      isDynamic,
    }
  }

  const fileMovingDone = (): Promise<void> => {
    if (moveQueue.idle()) {
      return Promise.resolve()
    }
    return new Promise(resolve => {
      moveQueue.drain = resolve
    })
  }

  return {
    ensureStaticAssetPath,
    fileMovingDone,
  }
}
