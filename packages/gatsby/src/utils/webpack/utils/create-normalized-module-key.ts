import path from "path"
import { slash } from "gatsby-core-utils"


export function createNormalizedModuleKey(
  resourcePath: string,
  rootContext: string
): string {
  const rootRelativeFilePath = resourcePath.replace(rootContext, ``)
  const [rootRelativeDir, potentialModuleName] = rootRelativeFilePath
    .split(path.sep)
    .filter(Boolean)
  const normalizedModuleKey =
    rootRelativeDir === `node_modules`
      ? `file://${path.join(rootRelativeDir, potentialModuleName)}`
      : `file://${rootRelativeFilePath.slice(1)}`
  return slash(normalizedModuleKey)
}
