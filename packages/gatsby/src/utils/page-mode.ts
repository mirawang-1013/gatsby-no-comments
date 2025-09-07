import { store } from "../redux"
import {
  IGatsbyPage,
  IGatsbyState,
  IMaterializePageMode,
  PageMode,
} from "../redux/types"
import { reportOnce } from "./report-once"
import { ROUTES_DIRECTORY } from "../constants"
import { Runner } from "../bootstrap/create-graphql-runner"
import { getDataStore } from "../datastore"

type IPageConfigFn = (arg: { params: Record<string, unknown> }) => {
  defer: boolean
}

const pageConfigMap = new Map<string, IPageConfigFn>()


export function getPageMode(page: IGatsbyPage, state?: IGatsbyState): PageMode {
  const { components } = state ?? store.getState()

  
  const component = components.get(page.componentPath) ?? {
    serverData: false,
    config: false,
  }

  return resolvePageMode(page, component)
}

function resolvePageMode(
  page: IGatsbyPage,
  component: { serverData: boolean; config: boolean }
): PageMode {
  let pageMode: PageMode | undefined = undefined
  if (component.serverData) {
    pageMode = `SSR`
  } else if (component.config) {
    const pageConfigFn = pageConfigMap.get(page.componentChunkName)
    if (!pageConfigFn) {
      
      
      
      
      return `SSG`
    }

    const fsRouteParams = (
      typeof page.context[`__params`] === `object`
        ? page.context[`__params`]
        : {}
    ) as Record<string, unknown>

    const pageConfig = pageConfigFn({ params: fsRouteParams })
    if (typeof pageConfig.defer === `boolean`) {
      pageMode = pageConfig.defer ? `DSG` : `SSG`
    }
  }

  if (!pageMode) {
    pageMode = page.defer ? `DSG` : `SSG`
  }
  if (
    pageMode !== `SSG` &&
    (page.path === `/404.html` || page.path === `/500.html`)
  ) {
    reportOnce(
      `Status page "${page.path}" ignores page mode ("${pageMode}") and force sets it to SSG (this page can't be lazily rendered).`
    )
    pageMode = `SSG`
  }

  return pageMode
}


export async function materializePageMode(): Promise<void> {
  const { pages, components } = store.getState()

  let dispatchCount = 0
  for (const page of pages.values()) {
    const component = components.get(page.componentPath)
    if (!component) {
      throw new Error(`Could not find matching component for page ${page.path}`)
    }
    const pageMode = resolvePageMode(page, component)

    
    
    
    if (pageMode !== `SSG`) {
      const action: IMaterializePageMode = {
        type: `MATERIALIZE_PAGE_MODE`,
        payload: { path: page.path, pageMode },
      }
      store.dispatch(action)
    }
    
    if (dispatchCount++ % 100 === 0) {
      await new Promise(resolve => setImmediate(resolve))
    }
  }
  await getDataStore().ready()
}

export async function preparePageTemplateConfigs(
  graphql: Runner
): Promise<void> {
  const { program } = store.getState()
  const pageRendererPath = `${program.directory}/${ROUTES_DIRECTORY}render-page.js`

  const pageRenderer = require(pageRendererPath)
  global[`__gatsbyGraphql`] = graphql

  await Promise.all(
    Array.from(store.getState().components.values()).map(async component => {
      if (component.config) {
        const componentInstance = await pageRenderer.getPageChunk({
          componentChunkName: component.componentChunkName,
        })
        const pageConfigFn = await componentInstance.config()
        if (typeof pageConfigFn !== `function`) {
          throw new Error(
            `Unexpected result of config factory. Expected "function", got "${typeof pageConfigFn}".`
          )
        }

        pageConfigMap.set(component.componentChunkName, pageConfigFn)
      }
    })
  )
  delete global[`__gatsbyGraphql`]
}
