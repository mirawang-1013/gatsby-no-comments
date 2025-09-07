import { match } from "@gatsbyjs/reach-router"
import type { IHeader } from "../../redux/types"
import { rankRoute } from "../rank-route"

type Headers = IHeader["headers"]
interface IHeaderWithScore extends IHeader {
  score: number
}


const normalizePath = (input: string): string =>
  input.endsWith(`/`) ? input : `${input}/`

export const createHeadersMatcher = (
  headers: Array<IHeader> | undefined,
  pathPrefix: string
): ((path: string, defaultHeaders: Headers) => Headers) => {
  function stripPathPrefix(path: string): string {
    if (pathPrefix && path.startsWith(pathPrefix)) {
      path = path.slice(pathPrefix.length)
    }

    return path
  }

  
  
  
  
  let dynamicHeaders: Array<IHeaderWithScore> = []
  const staticHeaders: Map<string, IHeader> = new Map()

  
  if (!headers || headers.length === 0) {
    return (_path: string, defaultHeaders: Headers) => defaultHeaders
  }

  for (const header of headers) {
    const source = stripPathPrefix(header.source)
    if (source.includes(`:`) || source.includes(`*`)) {
      
      const score = rankRoute(source)

      dynamicHeaders.push({
        ...header,
        score,
        source,
      })
    } else {
      staticHeaders.set(normalizePath(source), {
        ...header,
        source,
      })
    }
  }

  
  
  dynamicHeaders = dynamicHeaders.sort((a, b) => {
    const order = a.score - b.score
    if (order !== 0) {
      return order
    }
    return a.source.localeCompare(b.source)
  })

  return (path: string, defaultHeaders: Headers): Headers => {
    path = stripPathPrefix(path)

    
    
    const uniqueHeaders: Map<string, string> = new Map()

    
    for (const h of defaultHeaders) {
      uniqueHeaders.set(h.key, h.value)
    }

    
    for (const d of dynamicHeaders) {
      if (match(d.source, path)) {
        for (const h of d.headers) {
          uniqueHeaders.set(h.key, h.value)
        }
      }
    }

    const staticEntry = staticHeaders.get(normalizePath(path))

    
    if (staticEntry) {
      for (const h of staticEntry.headers) {
        uniqueHeaders.set(h.key, h.value)
      }
    }

    
    return Array.from(uniqueHeaders.entries()).map(([key, value]) => {
      return {
        key,
        value,
      }
    })
  }
}
