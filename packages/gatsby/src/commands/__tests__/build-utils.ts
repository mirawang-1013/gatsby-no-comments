import {
  IGatsbyState,
  IGatsbyPage,
  IHtmlFileState,
  IStaticQueryResultState,
} from "../../redux/types"

interface IMinimalStateSliceForTest {
  html: IGatsbyState["html"]
  pages: IGatsbyState["pages"]
  components: IGatsbyState["components"]
}

describe(`calcDirtyHtmlFiles`, () => {
  let calcDirtyHtmlFiles
  beforeEach(() => {
    jest.isolateModules(() => {
      calcDirtyHtmlFiles = require(`../build-utils`).calcDirtyHtmlFiles
    })
  })

  function generateStateToTestHelper(
    pages: Record<
      string,
      {
        dirty: number
        removedOrDeleted?: "deleted" | "not-recreated"
      }
    >
  ): IGatsbyState {
    const state: IMinimalStateSliceForTest = {
      pages: new Map<string, IGatsbyPage>(),
      html: {
        browserCompilationHash: `a-hash`,
        ssrCompilationHash: `a-hash`,
        trackedHtmlFiles: new Map<string, IHtmlFileState>(),
        unsafeBuiltinWasUsedInSSR: false,
        trackedStaticQueryResults: new Map<string, IStaticQueryResultState>(),
      },
      components: new Map(),
    }
    state.components.set(`/foo`, {
      componentPath: `/foo`,
      componentChunkName: `foo`,
      pages: new Set(),
      isInBootstrap: false,
      query: ``,
      serverData: false,
    })

    for (const pagePath in pages) {
      const page = pages[pagePath]

      if (page.removedOrDeleted !== `not-recreated`) {
        state.pages.set(pagePath, {
          component: `/foo`,
          componentPath: `/foo`,
          componentChunkName: `foo`,
          context: {},
          internalComponentName: `foo`,
          isCreatedByStatefulCreatePages: false,
          path: pagePath,
          matchPath: undefined,
          pluginCreatorId: `foo`,
          
          pluginCreator___NODE: `foo`,
          updatedAt: 1,
          mode: `SSG`,
          defer: false,
          ownerNodeId: ``,
        })
      }

      state.html.trackedHtmlFiles.set(pagePath, {
        dirty: page.dirty,
        pageDataHash: `a-hash`,
        isDeleted: page.removedOrDeleted === `deleted`,
      })
    }

    return state as IGatsbyState
  }

  it(`nothing changed`, () => {
    const state = generateStateToTestHelper({
      
      "/to-reuse/": {
        dirty: 0,
      },
    })

    const results = calcDirtyHtmlFiles(state)

    
    expect(results.toRegenerate.sort()).toEqual([])
    expect(results.toDelete.sort()).toEqual([])
    expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([])
  })

  it(`content for few pages changed`, () => {
    const state = generateStateToTestHelper({
      
      "/to-regenerate/": {
        dirty: 42,
      },
      "/to-regenerate/nested/": {
        dirty: 42,
      },
    })

    const results = calcDirtyHtmlFiles(state)

    
    expect(results.toRegenerate.sort()).toEqual([
      `/to-regenerate/`,
      `/to-regenerate/nested/`,
    ])
    expect(results.toDelete.sort()).toEqual([])
    expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([])
  })

  it(`few pages were deleted`, () => {
    const state = generateStateToTestHelper({
      
      "/deleted/": {
        dirty: 0,
        removedOrDeleted: `deleted`,
      },
      "/deleted/nested/": {
        dirty: 42,
        removedOrDeleted: `deleted`,
      },
    })

    const results = calcDirtyHtmlFiles(state)

    
    expect(results.toRegenerate.sort()).toEqual([])
    expect(results.toDelete.sort()).toEqual([`/deleted/`, `/deleted/nested/`])
    expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([])
  })

  it(`few pages were not re-created`, () => {
    const state = generateStateToTestHelper({
      
      "/not-recreated/": {
        dirty: 0,
        removedOrDeleted: `not-recreated`,
      },
      "/not-recreated/nested/": {
        dirty: 0,
        removedOrDeleted: `not-recreated`,
      },
    })

    const results = calcDirtyHtmlFiles(state)

    
    expect(results.toRegenerate.sort()).toEqual([])
    expect(results.toDelete.sort()).toEqual([
      `/not-recreated/`,
      `/not-recreated/nested/`,
    ])
    expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([])
  })

  describe(`onCreatePage + deletePage + createPage that change path of a page (remove trailing slash)`, () => {
    it(`page is dirty`, () => {
      const state = generateStateToTestHelper({
        
        
        "/remove-trailing-slashes-dirty/": {
          dirty: 0,
          removedOrDeleted: `deleted`,
        },
        "/remove-trailing-slashes-dirty": {
          dirty: 42,
        },
      })

      const results = calcDirtyHtmlFiles(state)

      
      
      
      expect(results.toRegenerate.sort()).toEqual([
        `/remove-trailing-slashes-dirty`,
      ])
      expect(results.toDelete.sort()).toEqual([])
      expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([
        `/remove-trailing-slashes-dirty/`,
      ])
    })

    it(`page is NOT dirty`, () => {
      const state = generateStateToTestHelper({
        
        
        "/remove-trailing-slashes-not-dirty/": {
          dirty: 0,
          removedOrDeleted: `deleted`,
        },
        "/remove-trailing-slashes-not-dirty": {
          dirty: 0,
        },
      })

      const results = calcDirtyHtmlFiles(state)

      
      
      
      expect(results.toRegenerate.sort()).toEqual([])
      expect(results.toDelete.sort()).toEqual([])
      expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([
        `/remove-trailing-slashes-not-dirty/`,
      ])
    })
  })

  it(`slash was removed between builds (without onCreatePage + deletePage combination)`, () => {
    const state = generateStateToTestHelper({
      
      
      
      "/slash-removed-without-onCreatePage/": {
        dirty: 0,
        removedOrDeleted: `not-recreated`,
      },
      "/slash-removed-without-onCreatePage": {
        dirty: 1,
      },
    })

    const results = calcDirtyHtmlFiles(state)

    expect(results.toRegenerate.sort()).toEqual([
      `/slash-removed-without-onCreatePage`,
    ])
    expect(results.toDelete.sort()).toEqual([])
    expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([
      `/slash-removed-without-onCreatePage/`,
    ])
  })

  describe(`onCreatePage + deletePage + createPage that change path casing of a page`, () => {
    it(`linux (case sensitive file system)`, () => {
      let isolatedCalcDirtyHtmlFiles
      jest.isolateModules(() => {
        process.env.TEST_FORCE_CASE_FS = `SENSITIVE`
        isolatedCalcDirtyHtmlFiles =
          require(`../build-utils`).calcDirtyHtmlFiles
        delete process.env.TEST_FORCE_CASE_FS
      })

      const state = generateStateToTestHelper({
        
        
        "/TEST/": {
          dirty: 0,
          removedOrDeleted: `deleted`,
        },
        "/test/": {
          dirty: 1,
        },
      })

      const results = isolatedCalcDirtyHtmlFiles(state)

      
      expect(results.toRegenerate.sort()).toEqual([`/test/`])
      expect(results.toDelete.sort()).toEqual([`/TEST/`])
      expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([])
    })

    it(`windows / mac (case insensitive file system)`, () => {
      let isolatedCalcDirtyHtmlFiles
      jest.isolateModules(() => {
        process.env.TEST_FORCE_CASE_FS = `INSENSITIVE`
        isolatedCalcDirtyHtmlFiles =
          require(`../build-utils`).calcDirtyHtmlFiles
        delete process.env.TEST_FORCE_CASE_FS
      })

      const state = generateStateToTestHelper({
        
        
        "/TEST/": {
          dirty: 0,
          removedOrDeleted: `deleted`,
        },
        "/test/": {
          dirty: 1,
        },
      })

      const results = isolatedCalcDirtyHtmlFiles(state)

      
      
      expect(results.toRegenerate.sort()).toEqual([`/test/`])
      expect(results.toDelete.sort()).toEqual([])
      expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([
        `/TEST/`,
      ])
    })
  })

  
  
  it(`kitchen sink`, () => {
    const state = generateStateToTestHelper({
      
      "/to-reuse/": {
        dirty: 0,
      },

      
      "/to-regenerate/": {
        dirty: 42,
      },
      "/to-regenerate/nested/": {
        dirty: 42,
      },

      
      "/deleted/": {
        dirty: 0,
        removedOrDeleted: `deleted`,
      },
      "/deleted/nested/": {
        dirty: 42,
        removedOrDeleted: `deleted`,
      },

      
      "/not-recreated/": {
        dirty: 0,
        removedOrDeleted: `not-recreated`,
      },
      "/not-recreated/nested/": {
        dirty: 0,
        removedOrDeleted: `not-recreated`,
      },

      
      
      "/remove-trailing-slashes-dirty/": {
        dirty: 0,
        removedOrDeleted: `deleted`,
      },
      "/remove-trailing-slashes-dirty": {
        dirty: 42,
      },

      
      
      "/remove-trailing-slashes-not-dirty/": {
        dirty: 0,
        removedOrDeleted: `deleted`,
      },
      "/remove-trailing-slashes-not-dirty": {
        dirty: 0,
      },

      
      
      
      "/slash-removed-without-onCreatePage/": {
        dirty: 0,
        removedOrDeleted: `not-recreated`,
      },
      "/slash-removed-without-onCreatePage": {
        dirty: 1,
      },
    })

    const results = calcDirtyHtmlFiles(state)

    expect(results.toRegenerate.sort()).toEqual([
      `/remove-trailing-slashes-dirty`,
      `/slash-removed-without-onCreatePage`,
      `/to-regenerate/`,
      `/to-regenerate/nested/`,
    ])
    expect(results.toDelete.sort()).toEqual([
      `/deleted/`,
      `/deleted/nested/`,
      `/not-recreated/`,
      `/not-recreated/nested/`,
    ])
    expect(Array.from(results.toCleanupFromTrackedState).sort()).toEqual([
      `/remove-trailing-slashes-dirty/`,
      `/remove-trailing-slashes-not-dirty/`,
      `/slash-removed-without-onCreatePage/`,
    ])
  })
})
