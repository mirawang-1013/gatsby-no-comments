import type { GatsbyFunctionResponse, GatsbyFunctionRequest } from "gatsby"
import * as path from "path"
import * as fs from "fs-extra"
import { get as httpsGet } from "https"
import { get as httpGet, IncomingMessage, ClientRequest } from "http"
import { tmpdir } from "os"
import { pipeline } from "stream"
import { URL } from "url"
import { promisify } from "util"

import type { ISSRData, EnginePage } from "./entry"
import { link, rewritableMethods as linkRewritableMethods } from "linkfs"

const cdnDatastorePath = `%CDN_DATASTORE_PATH%`


const cdnDatastoreOrigin = `%CDN_DATASTORE_ORIGIN%`
const PATH_PREFIX = `%PATH_PREFIX%`




const cacheDir = path.join(__dirname, `..`)





process.chdir(path.join(cacheDir, `..`))

function setupFsWrapper(): string {
  
  try {
    fs.accessSync(__filename, fs.constants.W_OK)
    return path.join(cacheDir, `data`, `datastore`)
  } catch (e) {
    

    const TEMP_DIR = path.join(tmpdir(), `gatsby`)
    const TEMP_CACHE_DIR = path.join(TEMP_DIR, `.cache`)

    global.__GATSBY.root = TEMP_DIR

    
    const rewrites = [
      [path.join(cacheDir, `caches`), path.join(TEMP_CACHE_DIR, `caches`)],
      [
        path.join(cacheDir, `caches-lmdb`),
        path.join(TEMP_CACHE_DIR, `caches-lmdb`),
      ],
      [path.join(cacheDir, `data`), path.join(TEMP_CACHE_DIR, `data`)],
    ]

    console.log(`Preparing Gatsby filesystem`, {
      from: cacheDir,
      to: TEMP_CACHE_DIR,
      rewrites,
    })

    
    function mapPathUsingRewrites(fsPath: fs.PathLike): string {
      let filename = path.resolve(String(fsPath))
      for (const [from, to] of rewrites) {
        if (filename.indexOf(from) === 0) {
          const rootRegex = /(?:^[a-zA-Z]:\\$)|(?:^\/$)/ 
          const isRoot = from.match(rootRegex)
          const baseRegex = `^(` + from.replace(/\\/g, `\\\\`) + `)`

          if (isRoot) {
            const regex = new RegExp(baseRegex)
            filename = filename.replace(regex, () => to + path.sep)
          } else {
            const regex = new RegExp(baseRegex + `(\\\\|/|$)`)
            filename = filename.replace(regex, (_match, _p1, p2) => to + p2)
          }
        }
      }
      return filename
    }

    function applyRename<
      T = typeof import("fs") | typeof import("fs").promises
    >(fsToRewrite: T, lfs: T, method: "rename" | "renameSync"): void {
      const original = fsToRewrite[method]
      if (original) {
        
        lfs[method] = (
          ...args: Parameters<typeof import("fs")["rename" | "renameSync"]>
        ): ReturnType<typeof import("fs")["rename" | "renameSync"]> => {
          args[0] = mapPathUsingRewrites(args[0])
          args[1] = mapPathUsingRewrites(args[1])
          
          
          return original.apply(fsToRewrite, args)
        }
      }
    }

    
    linkRewritableMethods.push(`createWriteStream`, `createReadStream`, `rm`)

    function createLinkedFS<
      T = typeof import("fs") | typeof import("fs").promises
    >(fsToRewrite: T): T {
      const linkedFS = link(fsToRewrite, rewrites) as T

      
      applyRename(fsToRewrite, linkedFS, `rename`)
      applyRename(fsToRewrite, linkedFS, `renameSync`)

      return linkedFS
    }

    
    const lfs = createLinkedFS(fs)

    
    for (const key in lfs) {
      if (Object.hasOwnProperty.call(fs[key], `native`)) {
        lfs[key].native = fs[key].native
      }
    }
    
    
    
    lfs.promises = createLinkedFS(fs.promises)

    const originalWritesStream = fs.WriteStream
    function LinkedWriteStream(
      this: fs.WriteStream,
      ...args: Parameters<(typeof fs)["createWriteStream"]>
    ): fs.WriteStream {
      args[0] = mapPathUsingRewrites(args[0])
      args[1] =
        typeof args[1] === `string`
          ? {
              flags: args[1],
              
              fs: lfs,
            }
          : {
              ...(args[1] || {}),
              
              fs: lfs,
            }

      
      return originalWritesStream.apply(this, args)
    }
    LinkedWriteStream.prototype = Object.create(originalWritesStream.prototype)
    
    lfs.WriteStream = LinkedWriteStream

    const originalReadStream = fs.ReadStream
    function LinkedReadStream(
      this: fs.ReadStream,
      ...args: Parameters<(typeof fs)["createReadStream"]>
    ): fs.ReadStream {
      args[0] = mapPathUsingRewrites(args[0])
      args[1] =
        typeof args[1] === `string`
          ? {
              flags: args[1],
              
              fs: lfs,
            }
          : {
              ...(args[1] || {}),
              
              fs: lfs,
            }

      
      return originalReadStream.apply(this, args)
    }
    LinkedReadStream.prototype = Object.create(originalReadStream.prototype)
    
    lfs.ReadStream = LinkedReadStream

    const dbPath = path.join(TEMP_CACHE_DIR, `data`, `datastore`)

    
    
    
    global._fsWrapper = lfs

    if (!cdnDatastorePath) {
      const dir = `data`
      if (
        !process.env.NETLIFY_LOCAL &&
        fs.existsSync(path.join(TEMP_CACHE_DIR, dir))
      ) {
        console.log(`directory already exists`)
        return dbPath
      }
      console.log(`Start copying ${dir}`)

      fs.copySync(path.join(cacheDir, dir), path.join(TEMP_CACHE_DIR, dir))
      console.log(`End copying ${dir}`)
    }

    return dbPath
  }
}

global.__GATSBY = {
  root: process.cwd(),
  buildId: ``,
}


if (`%IMAGE_CDN_URL_GENERATOR_MODULE_RELATIVE_PATH%`) {
  global.__GATSBY.imageCDNUrlGeneratorModulePath = require.resolve(
    `%IMAGE_CDN_URL_GENERATOR_MODULE_RELATIVE_PATH%`
  )
}

if (`%FILE_CDN_URL_GENERATOR_MODULE_RELATIVE_PATH%`) {
  global.__GATSBY.fileCDNUrlGeneratorModulePath = require.resolve(
    `%FILE_CDN_URL_GENERATOR_MODULE_RELATIVE_PATH%`
  )
}

const dbPath = setupFsWrapper()




type GraphQLEngineType =
  import("../../schema/graphql-engine/entry").GraphQLEngine

const { GraphQLEngine } =
  require(`../query-engine`) as typeof import("../../schema/graphql-engine/entry")

const { getData, renderPageData, renderHTML, findEnginePageByPath } =
  require(`./index`) as typeof import("./entry")

const streamPipeline = promisify(pipeline)

function get(
  url: string,
  callback?: (res: IncomingMessage) => void
): ClientRequest {
  return new URL(url).protocol === `https:`
    ? httpsGet(url, callback)
    : httpGet(url, callback)
}

interface IEngineError extends Error {
  downloadError?: boolean
}

function shouldDownloadDatastoreFromCDN(): boolean {
  return !!cdnDatastorePath
}

async function downloadDatastoreFromCDN(origin: string): Promise<void> {
  const cdnDatastore = `${origin}/${cdnDatastorePath}`
  
  const downloadPath = dbPath + `/data.mdb`
  console.log(
    `Downloading datastore from CDN (${cdnDatastore} -> ${downloadPath})`
  )

  await fs.ensureDir(dbPath)
  await new Promise((resolve, reject) => {
    const req = get(cdnDatastore, response => {
      if (
        !response.statusCode ||
        response.statusCode < 200 ||
        response.statusCode > 299
      ) {
        const engineError = new Error(
          `Failed to download ${cdnDatastore}: ${response.statusCode} ${
            response.statusMessage || ``
          }`
        ) as IEngineError
        engineError.downloadError = true
        reject(engineError)
        return
      }

      const fileStream = fs.createWriteStream(downloadPath)
      streamPipeline(response, fileStream)
        .then(resolve)
        .catch(error => {
          console.log(`Error downloading ${cdnDatastore}`, error)
          const engineError = error as IEngineError
          engineError.downloadError = true
          reject(engineError)
        })
    })

    req.on(`error`, error => {
      console.log(`Error downloading ${cdnDatastore}`, error)
      const engineError = error as IEngineError
      engineError.downloadError = true
      reject(engineError)
    })
  })
  console.log(`Downloaded datastore from CDN`)
}

async function initializeGraphqlEngine(
  origin: string
): Promise<GraphQLEngineType> {
  if (shouldDownloadDatastoreFromCDN()) {
    await downloadDatastoreFromCDN(origin)
  }

  const graphqlEngine = new GraphQLEngine({
    dbPath,
  })

  await graphqlEngine.ready

  return graphqlEngine
}

let memoizedGraphqlEnginePromise: Promise<GraphQLEngineType> | null = null
const originToGraphqlEnginePromise = new Map<
  string,
  Promise<GraphQLEngineType> | null | Error
>()

function tryToInitializeGraphqlEngineFromCollectedOrigins(): Promise<GraphQLEngineType> {
  for (const [origin, originEngineState] of originToGraphqlEnginePromise) {
    if (!(originEngineState instanceof Error)) {
      if (originEngineState === null) {
        const engineForOriginPromise = initializeGraphqlEngine(origin).catch(
          e => {
            originToGraphqlEnginePromise.set(
              origin,
              e instanceof Error ? e : new Error(e)
            )

            if (e.downloadError) {
              return tryToInitializeGraphqlEngineFromCollectedOrigins()
            }

            throw e
          }
        )
        originToGraphqlEnginePromise.set(origin, engineForOriginPromise)
        return engineForOriginPromise
      } else {
        return originEngineState
      }
    }
  }

  return Promise.reject(new Error(`No engine available`))
}

function memoizedInitializeGraphqlEngine(
  origin: string
): Promise<GraphQLEngineType> {
  if (!originToGraphqlEnginePromise.has(origin)) {
    
    originToGraphqlEnginePromise.set(origin, null)
  }

  if (!memoizedGraphqlEnginePromise) {
    
    memoizedGraphqlEnginePromise =
      tryToInitializeGraphqlEngineFromCollectedOrigins().catch(e => {
        
        
        memoizedGraphqlEnginePromise = null
        throw e
      })
  }
  return memoizedGraphqlEnginePromise
}

memoizedInitializeGraphqlEngine(cdnDatastoreOrigin).catch(
  () =>
    
    null
)

function reverseFixedPagePath(pageDataRequestPath: string): string {
  return pageDataRequestPath === `index` ? `/` : pageDataRequestPath
}

function getPathInfo(requestPath: string):
  | {
      isPageData: boolean
      pagePath: string
    }
  | undefined {
  const matches = requestPath.matchAll(/^\/?page-data\/(.+)\/page-data.json$/gm)
  for (const [, requestedPagePath] of matches) {
    return {
      isPageData: true,
      pagePath: reverseFixedPagePath(requestedPagePath),
    }
  }

  
  return {
    isPageData: false,
    pagePath: requestPath,
  }
}

function setStatusAndHeaders({
  page,
  data,
  res,
}: {
  page: EnginePage
  data: ISSRData
  res: GatsbyFunctionResponse
}): void {
  if (page.mode === `SSR`) {
    if (data.serverDataStatus) {
      res.status(data.serverDataStatus)
    }
  }
  if (data.serverDataHeaders) {
    for (const [name, value] of Object.entries(data.serverDataHeaders)) {
      res.setHeader(name, value)
    }
  }
}

function getErrorBody(statusCode: number): string {
  let body = `<html><body><h1>${statusCode}</h1><p>${
    statusCode === 404 ? `Not found` : `Internal Server Error`
  }</p></body></html>`

  if (statusCode === 404 || statusCode === 500) {
    const filename = path.join(process.cwd(), `public`, `${statusCode}.html`)

    if (fs.existsSync(filename)) {
      body = fs.readFileSync(filename, `utf8`)
    }
  }

  return body
}

interface IPageInfo {
  page: EnginePage
  isPageData: boolean
  pagePath: string
}

function getPage(pathname: string): IPageInfo | undefined {
  const pathInfo = getPathInfo(pathname)
  if (!pathInfo) {
    return undefined
  }

  const { isPageData, pagePath } = pathInfo

  const page = findEnginePageByPath(pagePath)
  if (!page) {
    return undefined
  }

  return {
    page,
    isPageData,
    pagePath,
  }
}

async function engineHandler(
  req: GatsbyFunctionRequest,
  res: GatsbyFunctionResponse
): Promise<void> {
  try {
    let pageInfo: IPageInfo | undefined

    const originalPathName = req.url ?? ``

    if (PATH_PREFIX && originalPathName.startsWith(PATH_PREFIX)) {
      const maybePath = originalPathName.slice(PATH_PREFIX.length)
      pageInfo = getPage(maybePath)
    }

    if (!pageInfo) {
      pageInfo = getPage(originalPathName)
    }

    if (!pageInfo) {
      res.status(404).send(getErrorBody(404))
      return
    }

    const { pagePath, isPageData, page } = pageInfo

    const data = await getData({
      pathName: pagePath,
      getGraphqlEngine: () =>
        memoizedInitializeGraphqlEngine(
          req?.rawUrl ? new URL(req.rawUrl).origin : cdnDatastoreOrigin
        ),
      req,
    })

    if (isPageData) {
      const results = await renderPageData({ data })
      setStatusAndHeaders({ page, data, res })
      res.json(results)
      return
    } else {
      const results = await renderHTML({ data })
      setStatusAndHeaders({ page, data, res })
      res.send(results)
      return
    }
  } catch (e) {
    console.error(`Engine failed to handle request`, e)
    res.status(500).send(getErrorBody(500))
  }
}

export default engineHandler
