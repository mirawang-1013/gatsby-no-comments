import { generateQueryFromString } from "./extract-query"
import fs from "fs-extra"
import { Reporter } from "gatsby/reporter"
import { extractModel } from "./path-utils"
import { CODES, prefixId } from "./error-utils"


export function collectionExtractQueryString(
  absolutePath: string,
  reporter: Reporter,
  nodeIds?: Array<string>
): string | null {
  let queryString: string | null = null

  const modelType = extractModel(absolutePath)

  
  
  
  if (!modelType) return null

  
  const fileContents = fs.readFileSync(absolutePath).toString()

  
  
  if (
    fileContents.includes(`collectionGraphql`) ||
    fileContents.includes(`unstable_collectionGraphql`)
  ) {
    reporter.panicOnBuild({
      id: prefixId(CODES.CollectionGraphQL),
      context: {
        sourceMessage: `The "collectionGraphql" (or "unstable_collectionGraphql") API was removed. Please use the "createPages" API instead to filter collection routes.`,
      },
      filePath: absolutePath,
    })
  }

  
  
  queryString = generateQueryFromString(modelType, absolutePath, nodeIds)

  return queryString
}
