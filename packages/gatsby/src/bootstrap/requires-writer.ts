import _ from "lodash"
import path from "path"
import fs from "fs-extra"
import reporter from "gatsby-cli/lib/reporter"
import { match } from "@gatsbyjs/reach-router"
import { joinPath, md5, slash } from "gatsby-core-utils"
import { store, emitter } from "../redux/"
import { IGatsbyState, IGatsbyPage, IGatsbySlice } from "../redux/types"
import {
  writeModule,
  getAbsolutePathForVirtualModule,
} from "../utils/gatsby-webpack-virtual-modules"
import { getPageMode } from "../utils/page-mode"
import { devSSRWillInvalidate } from "../commands/build-html"
import { rankRoute } from "../utils/rank-route"

const hasContentFilePath = (componentPath: string): boolean =>
  componentPath.includes(`?__contentFilePath=`)

interface IGatsbyPageComponent {
  componentPath: string
  componentChunkName: string
  hasHeadComponent: boolean
}

interface IGatsbyPageMatchPath {
  path: string
  matchPath: string | undefined
}

let lastHash: string | null = null

export const resetLastHash = (): void => {
  lastHash = null
}

type IBareComponentData = Pick<
  IGatsbyPageComponent,
  `componentPath` | `componentChunkName`
> & {
  hasHeadComponent: boolean
}

export const getComponents = (
  pages: Array<IGatsbyPage>,
  slices: IGatsbyState["slices"],
  components: IGatsbyState["components"]
): Array<IGatsbyPageComponent> => {
  const pickComponentFields = (
    page: IGatsbyPage | IGatsbySlice
  ): IBareComponentData => {
    return {
      componentPath: page.componentPath,
      componentChunkName: page.componentChunkName,
      hasHeadComponent: components.get(page.componentPath)?.Head ?? false,
    }
  }

  return _.orderBy(
    _.uniqBy(
      _.map([...pages, ...slices.values()], pickComponentFields),
      c => c.componentChunkName
    ),
    c => c.componentChunkName
  )
}


const getMatchPaths = (
  pages: Array<IGatsbyPage>
): Array<IGatsbyPageMatchPath> => {
  interface IMatchPathEntry extends IGatsbyPage {
    index: number
    score: number
    matchPath: string
  }

  const createMatchPathEntry = (
    page: IGatsbyPage,
    index: number
  ): IMatchPathEntry => {
    const { matchPath } = page

    if (matchPath === undefined) {
      return reporter.panic(
        `Error: matchPath property is undefined for page ${page.path}, should be a string`
      ) as never
    }

    return {
      ...page,
      matchPath,
      index,
      score: rankRoute(matchPath),
    }
  }

  const matchPathPages: Array<IMatchPathEntry> = []

  pages.forEach((page: IGatsbyPage, index: number): void => {
    if (page.matchPath && getPageMode(page) === `SSG`) {
      matchPathPages.push(createMatchPathEntry(page, index))
    }
  })

  
  
  
  
  
  if (matchPathPages.length) {
    const newMatches: Array<IMatchPathEntry> = []

    pages.forEach((page: IGatsbyPage, index: number): void => {
      const isInsideMatchPath = !!matchPathPages.find(
        pageWithMatchPath =>
          !page.matchPath && match(pageWithMatchPath.matchPath, page.path)
      )

      if (isInsideMatchPath) {
        newMatches.push(
          createMatchPathEntry(
            {
              ...page,
              matchPath: page.path,
            },
            index
          )
        )
      }
    })
    
    matchPathPages.push(...newMatches)
  }

  return matchPathPages
    .sort((a, b) => {
      
      const order = b.score - a.score
      if (order !== 0) {
        return order
      }

      
      
      return a.matchPath.localeCompare(b.matchPath)
    })
    .map(({ path, matchPath }) => {
      return { path, matchPath }
    })
}


export const writeAll = async (state: IGatsbyState): Promise<boolean> => {
  const { program, slices } = state
  const pages = [...state.pages.values()]
  const matchPaths = getMatchPaths(pages)
  const components = getComponents(pages, slices, state.components)
  let cleanedSSRVisitedPageComponents: Array<IGatsbyPageComponent> = []

  if (process.env.GATSBY_EXPERIMENTAL_DEV_SSR) {
    const ssrVisitedPageComponents = [
      ...(state.visitedPages.get(`server`)?.values() || []),
    ]

    
    cleanedSSRVisitedPageComponents = components.filter(
      c =>
        ssrVisitedPageComponents.some(s => s === c.componentChunkName) ||
        c.componentChunkName.startsWith(`slice---`)
    )
  }

  const newHash = await md5(
    JSON.stringify({
      matchPaths,
      components,
      cleanedSSRVisitedPageComponents,
    })
  )

  if (newHash === lastHash) {
    
    return false
  }

  lastHash = newHash

  if (process.env.GATSBY_EXPERIMENTAL_DEV_SSR) {
    

    const lazySyncRequires = `exports.ssrComponents = {\n${cleanedSSRVisitedPageComponents
      .map(
        (c: IGatsbyPageComponent): string =>
          `  "${c.componentChunkName}": require("${joinPath(c.componentPath)}")`
      )
      .join(`,\n`)}
  }\n\n`

    writeModule(`$virtual/ssr-sync-requires`, lazySyncRequires)
    
    
    devSSRWillInvalidate()
  }

  
  let syncRequires = `
// prefer default export if available
const preferDefault = m => (m && m.default) || m
\n\n`
  syncRequires += `exports.components = {\n${components
    .map(
      (c: IGatsbyPageComponent): string =>
        `  "${c.componentChunkName}": preferDefault(require("${joinPath(
          c.componentPath
        )}"))`
    )
    .join(`,\n`)}
}\n\n`

  
  let asyncRequires = ``

  if (
    process.env.gatsby_executing_command === `develop` ||
    (_CFLAGS_.GATSBY_MAJOR === `5` && process.env.GATSBY_PARTIAL_HYDRATION)
  ) {
    asyncRequires = `exports.components = {\n${components
      .map((c: IGatsbyPageComponent): string => {
        // we need a relative import path to keep contenthash the same if directory changes
        const relativeComponentPath = path.relative(
          getAbsolutePathForVirtualModule(`$virtual`),
          c.componentPath
        )

        const rqPrefix = hasContentFilePath(relativeComponentPath) ? `&` : `?`

        return `  "${c.componentChunkName}": () => import("${slash(
          `./${relativeComponentPath}`
        )}${rqPrefix}export=default" )`
      })
      .join(`,\n`)}
}\n\n

exports.head = {\n${components
      .map((c: IGatsbyPageComponent): string | undefined => {
        if (!c.hasHeadComponent) {
          return undefined
        }
        // we need a relative import path to keep contenthash the same if directory changes
        const relativeComponentPath = path.relative(
          getAbsolutePathForVirtualModule(`$virtual`),
          c.componentPath
        )

        const rqPrefix = hasContentFilePath(relativeComponentPath) ? `&` : `?`

        return `  "${c.componentChunkName}": () => import("${slash(
          `./${relativeComponentPath}`
        )}${rqPrefix}export=head" )`
      })
      .filter(Boolean)
      .join(`,\n`)}
}\n\n`
  } else {
    asyncRequires = `exports.components = {\n${components
      .map((c: IGatsbyPageComponent): string => {
        // we need a relative import path to keep contenthash the same if directory changes
        const relativeComponentPath = path.relative(
          getAbsolutePathForVirtualModule(`$virtual`),
          c.componentPath
        )
        return `  "${c.componentChunkName}": () => import("${slash(
          `./${relativeComponentPath}`
        )}" )`
      })
      .join(`,\n`)}
}\n\n`
  }

  const writeAndMove = (
    virtualFilePath: string,
    file: string,
    data: string
  ): Promise<void> => {
    writeModule(virtualFilePath, data)

    
    
    
    const destination = joinPath(program.directory, `.cache`, file)
    const tmp = `${destination}.${Date.now()}`
    return fs
      .writeFile(tmp, data)
      .then(() => fs.move(tmp, destination, { overwrite: true }))
  }

  await Promise.all([
    writeAndMove(`$virtual/sync-requires.js`, `sync-requires.js`, syncRequires),
    writeAndMove(
      `$virtual/async-requires.js`,
      `async-requires.js`,
      asyncRequires
    ),
    writeAndMove(
      `$virtual/match-paths.json`,
      `match-paths.json`,
      JSON.stringify(matchPaths, null, 4)
    ),
  ])

  return true
}

const debouncedWriteAll = _.debounce(
  async (): Promise<void> => {
    const activity = reporter.activityTimer(`write out requires`, {
      id: `requires-writer`,
    })
    activity.start()
    await writeAll(store.getState())
    activity.end()
  },
  500,
  {
    
    
    leading: false,
  }
)


let listenerStarted = false
export const startListener = (): void => {
  
  if (listenerStarted) {
    return
  }
  listenerStarted = true

  if (process.env.GATSBY_EXPERIMENTAL_DEV_SSR) {
    
    emitter.on(`CREATE_SERVER_VISITED_PAGE`, async (): Promise<void> => {
      
      devSSRWillInvalidate()
      reporter.pendingActivity({ id: `requires-writer` })
      debouncedWriteAll()
    })
  }

  emitter.on(`CREATE_PAGE`, (): void => {
    reporter.pendingActivity({ id: `requires-writer` })
    debouncedWriteAll()
  })

  emitter.on(`CREATE_PAGE_END`, (): void => {
    reporter.pendingActivity({ id: `requires-writer` })
    debouncedWriteAll()
  })

  emitter.on(`DELETE_PAGE`, (): void => {
    reporter.pendingActivity({ id: `requires-writer` })
    debouncedWriteAll()
  })

  emitter.on(`DELETE_PAGE_BY_PATH`, (): void => {
    reporter.pendingActivity({ id: `requires-writer` })
    debouncedWriteAll()
  })
}
