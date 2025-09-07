import type { ErrorId } from "gatsby-cli/lib/structured-errors/error-map"
import { getNode } from "./../datastore"
import { IGatsbyNode, IGatsbyPage, INodeManifest } from "./../redux/types"
import reporter from "gatsby-cli/lib/reporter"
import { store } from "../redux/"
import { internalActions } from "../redux/actions"
import path from "path"
import fs from "fs-extra"
import fastq from "fastq"

interface INodeManifestPage {
  path?: string
}


interface INodeManifestOut {
  page: INodeManifestPage
  node: {
    id: string
  }
  foundPageBy: FoundPageBy
}

type FoundPageBy =
  | `ownerNodeId`
  | `filesystem-route-api`
  
  | `context.id`
  | `context.slug`
  | `queryTracking`
  | `none`

type PreviouslyWrittenNodeManifests = Map<string, Promise<INodeManifestOut>>

function getNodeManifestFileLimit(): number {
  const defaultLimit = 10000

  const overrideLimit =
    process.env.NODE_MANIFEST_FILE_LIMIT &&
    Number(process.env.NODE_MANIFEST_FILE_LIMIT)

  return overrideLimit || defaultLimit
}

const NODE_MANIFEST_FILE_LIMIT = getNodeManifestFileLimit()


async function findPageOwnedByNode({
  nodeId,
  fullNode,
  slug,
}: {
  nodeId: string
  fullNode: IGatsbyNode
  slug?: string
}): Promise<{
  page: INodeManifestPage
  foundPageBy: FoundPageBy
}> {
  const state = store.getState()
  const { pages, staticQueryComponents } = state
  const { byNode, byConnection, trackedComponents } = state.queries

  const nodeType = fullNode?.internal?.type

  const firstPagePathWithNodeAsDataDependency =
    
    byNode?.get(nodeId)?.values()?.next()?.value

  const firstPagePathWithNodeInGraphQLListField =
    
    
    
    byConnection?.get(nodeType)?.values()?.next()?.value

  let pagePath =
    firstPagePathWithNodeAsDataDependency ||
    firstPagePathWithNodeInGraphQLListField

  
  
  if (pagePath?.startsWith(`sq--`)) {
    const staticQueryComponentPath =
      staticQueryComponents?.get(pagePath)?.componentPath

    const firstPagePathUsingStaticQueryComponent: string | null =
      staticQueryComponentPath
        ? trackedComponents
            ?.get(staticQueryComponentPath)
            ?.pages?.values()
            ?.next()?.value
        : null

    pagePath = firstPagePathUsingStaticQueryComponent
  }

  let foundPageBy: FoundPageBy = pagePath ? `queryTracking` : `none`

  if (pages) {
    let ownerPagePath: string | undefined
    let foundOwnerNodeId = false

    
    for (const pageObject of pages.values()) {
      
      
      
      
      
      
      
      if (foundOwnerNodeId) {
        break
      }

      const path = pageObject.path

      const fullPage: IGatsbyPage | undefined = pages.get(path)

      foundOwnerNodeId = fullPage?.ownerNodeId === nodeId

      const foundPageIdInContext = fullPage?.context?.id === nodeId

      
      const foundPageSlugInContext = slug && fullPage?.context?.slug === slug

      if (foundOwnerNodeId) {
        foundPageBy = `ownerNodeId`
      } else if (foundPageIdInContext && fullPage) {
        const pageCreatedByPluginName = getNode(fullPage.pluginCreatorId)?.name

        const pageCreatedByFilesystemPlugin =
          pageCreatedByPluginName === `gatsby-plugin-page-creator`

        foundPageBy = pageCreatedByFilesystemPlugin
          ? `filesystem-route-api`
          : `context.id`
      } else if (foundPageSlugInContext && fullPage) {
        foundPageBy = `context.slug`
      }

      if (
        fullPage &&
        
        
        (foundOwnerNodeId ||
          
          
          
          
          
          
          
          
          foundPageIdInContext ||
          foundPageSlugInContext)
      ) {
        
        ownerPagePath = fullPage.path
      }
    }

    if (ownerPagePath) {
      pagePath = ownerPagePath
    }
  }

  return {
    page: {
      path: pagePath || null,
    },
    foundPageBy,
  }
}



export const foundPageByToLogIds = {
  none: `11801`,
  [`context.id`]: `11802`,
  [`context.slug`]: `11805`,
  queryTracking: `11803`,
  [`filesystem-route-api`]: `success`,
  ownerNodeId: `success`,
}


export function warnAboutNodeManifestMappingProblems({
  inputManifest,
  pagePath,
  foundPageBy,
  verbose,
}: {
  inputManifest: INodeManifest
  pagePath?: string
  foundPageBy: FoundPageBy
  verbose: boolean
}): { logId: string } {
  let logId: ErrorId | `success`

  switch (foundPageBy) {
    case `none`:
    case `context.id`:
    case `context.slug`:
    case `queryTracking`: {
      logId = foundPageByToLogIds[foundPageBy]
      if (verbose) {
        reporter.error({
          id: logId,
          context: {
            inputManifest,
            pagePath,
          },
        })
      }
      break
    }

    case `filesystem-route-api`:
    case `ownerNodeId`:
      logId = `success`
      break

    default: {
      throw Error(`Node Manifest mapping is in an impossible state`)
    }
  }

  return {
    logId,
  }
}


export async function processNodeManifest(
  inputManifest: INodeManifest,
  listOfUniqueErrorIds: Set<string>,
  nodeManifestPagePathMap: Map<string, string>,
  verboseLogs: boolean,
  previouslyWrittenNodeManifests: PreviouslyWrittenNodeManifests
): Promise<null | INodeManifestOut> {
  const nodeId = inputManifest.node.id
  const fullNode = getNode(nodeId)
  const noNodeWarningId = `11804`

  if (!fullNode) {
    if (verboseLogs) {
      reporter.error({
        id: noNodeWarningId,
        context: {
          pluginName: inputManifest.pluginName,
          nodeId,
        },
      })
    } else {
      listOfUniqueErrorIds.add(noNodeWarningId)
    }

    return null
  }

  
  const { page: nodeManifestPage, foundPageBy } = await findPageOwnedByNode({
    nodeId,
    fullNode,
    
    slug: fullNode?.slug as string,
  })

  const nodeManifestMappingProblemsContext = {
    inputManifest,
    pagePath: nodeManifestPage.path,
    foundPageBy,
    verbose: verboseLogs,
  }

  if (verboseLogs) {
    warnAboutNodeManifestMappingProblems(nodeManifestMappingProblemsContext)
  } else {
    const { logId } = warnAboutNodeManifestMappingProblems(
      nodeManifestMappingProblemsContext
    )

    if (logId !== `success`) {
      listOfUniqueErrorIds.add(logId)
    }
  }

  const finalManifest: INodeManifestOut = {
    node: inputManifest.node,
    page: nodeManifestPage,
    foundPageBy,
  }

  const gatsbySiteDirectory = store.getState().program.directory

  let fileNameBase = inputManifest.manifestId

  
  if (process.platform === `win32`) {
    fileNameBase = fileNameBase.replace(/:|\/|\*|\?|"|<|>|\||\\/g, `-`)
  }

  // write out the manifest file
  const manifestFilePath = path.join(
    gatsbySiteDirectory,
    `public`,
    `__node-manifests`,
    inputManifest.pluginName,
    `${fileNameBase}.json`
  )

  const manifestFileDir = path.dirname(manifestFilePath)

  await fs.ensureDir(manifestFileDir)

  const previouslyWrittenNodeManifest =
    await previouslyWrittenNodeManifests.get(inputManifest.manifestId)

  // write a manifest if we don't currently have one written for this ID
  // or if we can replace the written one with a manifest that has found a page
  // NOTE: We still want to write out a manifest if foundPageBy is "none", this helps with error messaging
  //       But we prefer to write a manifest that has a foundPageBy that is NOT "none"
  const shouldWriteManifest =
    !previouslyWrittenNodeManifest ||
    (previouslyWrittenNodeManifest?.foundPageBy === `none` &&
      finalManifest.foundPageBy !== `none`)

  if (shouldWriteManifest) {
    const writePromise = fs.writeJSON(manifestFilePath, finalManifest)

    // This prevents two manifests from writing to the same file at the same time
    previouslyWrittenNodeManifests.set(
      inputManifest.manifestId,
      new Promise(resolve => {
        writePromise.then(() => {
          resolve(finalManifest)
        })
      })
    )

    await writePromise
  }

  if (shouldWriteManifest && verboseLogs) {
    reporter.info(
      `Plugin ${inputManifest.pluginName} created a manifest with the id ${fileNameBase}`
    )
  } else if (verboseLogs) {
    reporter.info(
      `Plugin ${inputManifest.pluginName} created a manifest with the id ${fileNameBase} but it was not written to disk because it was already written to disk previously.`
    )
  }

  if (nodeManifestPage.path) {
    nodeManifestPagePathMap.set(nodeManifestPage.path, fileNameBase)
  }

  return finalManifest
}

function nodeManifestSortComparerAscendingUpdatedAt(a, b): number {
  /**
   * Prioritize node manifests that have an updatedAtUTC so that manifests known to be
   * newest are written to disk first. If neither have an updatedAtUTC, there isn't
   * anything to sort
   */
  if (!a.updatedAtUTC && !b.updatedAtUTC) {
    return 0
  }

  if (!a.updatedAtUTC) {
    return 1
  }

  if (!b.updatedAtUTC) {
    return -1
  }

  return Date.parse(a.updatedAtUTC) - Date.parse(b.updatedAtUTC)
}

/**
 * Grabs all pending node manifests, processes them, writes them to disk,
 * and then removes them from the store.
 * Manifest files are added via the public unstable_createNodeManifest action in sourceNodes
 */
export async function processNodeManifests(): Promise<Map<
  string,
  string
> | null> {
  const verboseLogs =
    process.env.gatsby_log_level === `verbose` ||
    process.env.VERBOSE_NODE_MANIFEST === `true`

  const startTime = Date.now()
  let { nodeManifests } = store.getState()

  const totalManifests = nodeManifests.length

  if (totalManifests === 0) {
    return null
  }

  let totalProcessedManifests = 0
  let totalFailedManifests = 0
  const nodeManifestPagePathMap: Map<string, string> = new Map()
  const listOfUniqueErrorIds: Set<string> = new Set()
  const previouslyWrittenNodeManifests: PreviouslyWrittenNodeManifests =
    new Map()

  async function processNodeManifestTask(
    manifest: INodeManifest,
    cb: fastq.done<any>
  ): Promise<void> {
    const processedManifest = await processNodeManifest(
      manifest,
      listOfUniqueErrorIds,
      nodeManifestPagePathMap,
      verboseLogs,
      previouslyWrittenNodeManifests
    )

    if (processedManifest) {
      totalProcessedManifests++
    } else {
      totalFailedManifests++
    }

    // `setImmediate` below is a workaround against stack overflow
    // occurring when there are many manifests
    setImmediate(() => cb(null, true))
    return
  }

  const processNodeManifestQueue = fastq(processNodeManifestTask, 25)

  if (totalManifests > NODE_MANIFEST_FILE_LIMIT) {
    nodeManifests = [...nodeManifests]
    nodeManifests.sort(nodeManifestSortComparerAscendingUpdatedAt)
    nodeManifests = nodeManifests.slice(0, NODE_MANIFEST_FILE_LIMIT)
  }

  for (const manifest of nodeManifests) {
    processNodeManifestQueue.push(manifest, () => {})
  }

  if (!processNodeManifestQueue.idle()) {
    await new Promise(resolve => {
      processNodeManifestQueue.drain = resolve as () => unknown
    })
  }

  const pluralize = (length: number): string =>
    length > 1 || length === 0 ? `s` : ``

  const endTime = Date.now()

  reporter.info(
    `Wrote out ${totalProcessedManifests} node page manifest file${pluralize(
      totalProcessedManifests
    )} in ${endTime - startTime} ms. ${
      totalFailedManifests > 0
        ? `. ${totalFailedManifests} manifest${pluralize(
            totalFailedManifests
          )} couldn't be processed.`
        : ``
    }`
  )

  reporter.info(
    (!verboseLogs && listOfUniqueErrorIds.size > 0
      ? `unstable_createNodeManifest produced warnings [${[
          ...listOfUniqueErrorIds,
        ].join(`, `)}]. `
      : ``) +
      `To see full warning messages set process.env.VERBOSE_NODE_MANIFEST to "true".\nVisit https://gatsby.dev/nodemanifest for more info on Node Manifests.`
  )

  // clean up all pending manifests from the store
  store.dispatch(internalActions.deleteNodeManifests())
  return nodeManifestPagePathMap
}
