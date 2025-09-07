import { writeFile } from "fs-extra"
import { REDIRECTS_FILENAME } from "./constants"
import { emitRedirects, emitRewrites } from "./ipc"

export default async function writeRedirectsFile(
  pluginData,
  redirects,
  rewrites
) {
  const { publicFolder } = pluginData

  
  if (redirects && pluginData.pathPrefix) {
    redirects = redirects.map(redirect => {
      if (redirect.fromPath.startsWith(pluginData.pathPrefix)) {
        redirect.fromPath = redirect.fromPath.slice(
          pluginData.pathPrefix.length
        )
      }

      if (redirect.toPath.startsWith(pluginData.pathPrefix)) {
        redirect.toPath = redirect.toPath.slice(pluginData.pathPrefix.length)
      }

      return redirect
    })
  }

  
  let lastMessageSent
  redirects.forEach(redirect => {
    lastMessageSent = emitRedirects(redirect)
  })

  
  rewrites.forEach(rewrite => {
    lastMessageSent = emitRewrites(rewrite)
  })

  
  await lastMessageSent

  
  
  const FILE_PATH = publicFolder(REDIRECTS_FILENAME)
  return writeFile(FILE_PATH, JSON.stringify({ redirects, rewrites }))
}
