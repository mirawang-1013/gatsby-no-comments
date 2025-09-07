import { extractFieldWithoutUnion, removeFileExtension } from "./path-utils"




export function getCollectionRouteParams(
  urlTemplate: string,
  urlPath: string
): Record<string, string> {
  const params = {}

  
  const cleanedUrlTemplate = removeFileExtension(urlTemplate)
  const urlTemplateParts = cleanedUrlTemplate.split(`/`)
  
  
  const templateRegex = cleanedUrlTemplate
    .replace(/\./g, `\\.`) 
    .replace(/(\{.*?\})/g, `(.+)`)
    .split(`/`)
  const urlParts = urlPath.split(`/`)

  urlTemplateParts.forEach((part, i) => {
    if (!part.includes(`{`) || !part.includes(`}`)) {
      return
    }
    
    const match = urlParts[i]?.match(templateRegex[i])

    if (!match) {
      return
    }

    const keys = extractFieldWithoutUnion(part)

    keys.some((k, j) => {
      params[k] = match[j + 1]

      return !match
    })
  })

  return params
}
