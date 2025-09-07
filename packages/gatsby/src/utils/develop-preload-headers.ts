import { Response } from "express"
import * as path from "path"
import { fixedPagePath } from "gatsby-core-utils"
import { findPageByPath } from "./find-page-by-path"
import { readPageData } from "./page-data"
import { store } from "../redux"
import { getPageMode } from "./page-mode"


export async function appendPreloadHeaders(
  requestPath: string,
  res: Response
): Promise<void> {
  
  
  res.append(`Link`, `</commons.js>; rel=preload; as=script`)
  res.append(`Link`, `</socket.io/socket.io.js>; rel=preload; as=script`)

  const page = findPageByPath(store.getState(), requestPath, true)
  
  
  if (page) {
    
    res.append(
      `Link`,
      `</page-data/app-data.json>; rel=preload; as=fetch ; crossorigin`
    )

    
    
    const pagePathsToPreload = [`/404.html`, `/dev-404-page/`]
    if (
      getPageMode(page) !== `SSR` &&
      !pagePathsToPreload.includes(page.path)
    ) {
      
      pagePathsToPreload.unshift(page.path)
    }

    const staticQueriesToPreload = new Set<string>()
    for (const pagePath of pagePathsToPreload) {
      res.append(
        `Link`,
        `</${path.join(
          `page-data`,
          encodeURI(fixedPagePath(pagePath)),
          `page-data.json`
        )}>; rel=preload; as=fetch ; crossorigin`
      )

      try {
        const pageData = await readPageData(
          path.join(store.getState().program.directory, `public`),
          pagePath
        )

        
        
        for (const staticQueryHash of pageData.staticQueryHashes) {
          staticQueriesToPreload.add(staticQueryHash)
        }
      } catch (e) {
        
        
        
      }
    }

    
    for (const staticQueryHash of staticQueriesToPreload) {
      res.append(
        `Link`,
        `</page-data/sq/d/${staticQueryHash}.json>; rel=preload; as=fetch ; crossorigin`
      )
    }
  } else {
    
    
  }
}
