import { IGatsbyPage, IGatsbyState } from "../redux/types"
import { pick } from "@gatsbyjs/reach-router"












const findBestMatchingPage = (
  pages: Map<string, IGatsbyPage>,
  path: string
): IGatsbyPage | null => {
  
  
  const pagesByMatchPath: Record<string, IGatsbyPage> = {}
  for (const page of pages.values()) {
    const matchPath = page.matchPath
    if (matchPath) {
      pagesByMatchPath[matchPath] = page
    }
  }

  const routes = Object.keys(pagesByMatchPath).map(path => {
    return { path }
  })

  
  const picked = pick(routes, path)

  if (picked) {
    return pagesByMatchPath[picked.route.path]
  }

  return null
}

export function findPageByPath(
  state: IGatsbyState,
  path: string,
  fallbackTo404: boolean = false
): IGatsbyPage | undefined {
  const { pages } = state

  try {
    path = decodeURIComponent(path)
  } catch {
    
  }

  
  let page = pages.get(path)
  if (page) {
    return page
  }

  if (path === ``) {
    
    
    
    page = pages.get(`/`)
    if (page) {
      return page
    }
  }
  
  
  
  else if (path !== `/`) {
    
    const hasLeadingSlash = path.startsWith(`/`)
    const hasTrailingSlash = path.endsWith(`/`)

    const bare = path.slice(
      hasLeadingSlash ? 1 : 0,
      hasTrailingSlash ? -1 : path.length
    )

    ;[bare, `/` + bare, bare + `/`, `/` + bare + `/`].some(potentialPath => {
      page = pages.get(potentialPath)
      return !!page
    })
    if (page) {
      return page
    }
  }

  
  
  
  
  
  const matchingPage = findBestMatchingPage(pages, path)

  if (matchingPage) {
    return matchingPage
  }

  if (fallbackTo404) {
    return (
      findPageByPath(state, `/dev-404-page/`, false) ??
      findPageByPath(state, `/404.html`, false)
    )
  }
  return undefined
}
