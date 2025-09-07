import { hasFeature } from "gatsby-plugin-utils"
import _ from "lodash"
import path from "path"
import {
  convertUnionSyntaxToGraphql,
  extractField,
  extractFieldWithoutUnion,
  switchToPeriodDelimiters,
} from "./path-utils"



export function generateQueryFromString(
  queryOrModel: string,
  fileAbsolutePath: string,
  nodeIds?: Array<string>
): string {
  
  const fields = extractUrlParamsForQuery(fileAbsolutePath)

  
  const connectionQuery = _.camelCase(`all ${queryOrModel}`)

  const connectionArgs = nodeIds
    ? `(filter: { id: { in: ${JSON.stringify(nodeIds)} } })`
    : ``

  return `{${connectionQuery}${connectionArgs}{nodes{${fields}}}}`
}




export function reverseLookupParams(
  queryResults: Record<string, Record<string, unknown> | string>,
  absolutePath: string
): Record<string, string> {
  const reversedParams = {
    
    id: (queryResults.nodes ? queryResults.nodes[0] : queryResults).id,
  }

  absolutePath.split(path.sep).forEach(part => {
    const extracted = extractFieldWithoutUnion(part)

    extracted.forEach(extract => {
      if (extract === ``) return

      const results = _.get(
        queryResults.nodes ? queryResults.nodes[0] : queryResults,
        
        switchToPeriodDelimiters(extract)
      )
      reversedParams[extract] = results
    })
  })

  return reversedParams
}



function extractUrlParamsForQuery(createdPath: string): string {
  const parts = createdPath.split(path.sep)

  
  if (parts.some(s => s.includes(`.id}`)) === false) {
    parts.push(`{Model.id}`)
  }

  
  if (hasFeature(`content-file-path`)) {
    parts.push(`{Model.internal__contentFilePath}`)
  }

  return parts
    .reduce<Array<string>>(
      (queryParts: Array<string>, part: string): Array<string> => {
        if (part.includes(`{`) && part.includes(`}`)) {
          const fields = extractField(part)
          const derived = fields.map(f => deriveNesting(f))

          return queryParts.concat(derived)
        }

        return queryParts
      },
      []
    )
    .join(`,`)
}




function deriveNesting(part: string): string {
  if (part.includes(`__`)) {
    return part
      .split(`__`)
      .reverse()
      .reduce((path: string, part: string): string => {
        
        path = convertUnionSyntaxToGraphql(path)

        if (path) {
          return `${part}{${path}}`
        }
        return `${part}${path}`
      }, ``)
  }
  return part
}
