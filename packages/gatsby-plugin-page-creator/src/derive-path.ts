import _ from "lodash"
import slugify, { Options as ISlugifyOptions } from "@sindresorhus/slugify"
import type { Reporter } from "gatsby/reporter"
import {
  extractFieldWithoutUnion,
  extractAllCollectionSegments,
  switchToPeriodDelimiters,
  removeFileExtension,
} from "./path-utils"

const doubleForwardSlashes = /\/\/+/g

const indexRoute = /^\/?$/





export async function derivePath(
  path: string,
  node: Record<string, any>,
  reporter: Reporter,
  slugifyOptions?: ISlugifyOptions,
  getFieldValue?: (node: Record<string, any>, fieldPath: string) => any
): Promise<{ errors: number; derivedPath: string }> {
  
  let errors = 0

  
  let modifiedPath = removeFileExtension(path)

  
  const slugParts = extractAllCollectionSegments(path)

  
  for (const slugPart of slugParts) {
    
    const cleanedField = extractFieldWithoutUnion(slugPart)[0]
    const key = switchToPeriodDelimiters(cleanedField)

    
    const groupNodes = _.get(node.nodes, `[0]${key}`)
    
    const singleNode = getFieldValue
      ? await getFieldValue(node, key)
      : _.get(node, key)
    const nodeValue = groupNodes || singleNode

    
    if (nodeValue === undefined) {
      if (process.env.gatsby_log_level === `verbose`) {
        reporter.verbose(
          `Could not find value in the following node for key ${slugPart} (transformed to ${key}) for node:
    
            ${JSON.stringify(node, null, 2)}`
        )
      }

      errors++

      continue
    }

    
    const value = safeSlugify(nodeValue, slugifyOptions)

    
    modifiedPath = modifiedPath.replace(slugPart, value)
  }

  
  modifiedPath = modifiedPath.replace(doubleForwardSlashes, `/`)

  
  if (indexRoute.test(modifiedPath)) {
    modifiedPath = `index`
  }

  const derivedPath = modifiedPath

  return {
    errors,
    derivedPath,
  }
}




function safeSlugify(
  nodeValue: string,
  slugifyOptions?: ISlugifyOptions
): string {
  
  const input = String(nodeValue)
  const tempArr = input.split(`/`)

  return tempArr.map(v => slugify(v, slugifyOptions)).join(`/`)
}
