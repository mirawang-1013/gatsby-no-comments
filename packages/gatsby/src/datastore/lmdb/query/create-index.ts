import { inspect } from "util"
import { store } from "../../../redux"
import { IGatsbyNode } from "../../../redux/types"
import { IDataStore, ILmdbDatabases } from "../../types"
import { cartesianProduct, resolveFieldValue } from "./common"

interface IIndexingContext {
  databases: ILmdbDatabases
  datastore: IDataStore
}

export type IndexFields = Map<string, number> 

export interface IIndexMetadata {
  state: "ready" | "building" | "stale" | "error" | "initial"
  error?: string
  typeName: string
  keyPrefix: number | string
  keyFields: Array<[fieldName: string, orderDirection: number]>
  multiKeyFields: Array<string>

  
  
  stats: {
    keyCount: number
    itemCount: number
    maxKeysPerItem: number
  }
}

export const undefinedSymbol = Symbol.for(`undef`)

export type IndexFieldValue =
  | number
  | string
  | boolean
  | null
  | typeof undefinedSymbol
  | Array<IndexFieldValue>

export type IndexKey = Array<IndexFieldValue>

export async function createIndex(
  context: IIndexingContext,
  typeName: string,
  indexFields: IndexFields
): Promise<IIndexMetadata> {
  const indexName = buildIndexName(typeName, indexFields)
  const meta = getIndexMetadata(context, typeName, indexFields, false)

  switch (meta?.state) {
    case `ready`:
      return meta
    case `building`: {
      return indexReady(context, indexName)
    }
    case `initial`:
    default: {
      try {
        await lockIndex(context, indexName)
      } catch (err) {
        
        
        return indexReady(context, indexName)
      }
      return doCreateIndex(context, typeName, indexFields)
    }
  }
}

export function getIndexMetadata(
  context: IIndexingContext,
  typeName: string,
  indexFields: IndexFields,
  assertReady = true
): IIndexMetadata {
  const { databases } = context
  const indexName = buildIndexName(typeName, indexFields)
  const meta: IIndexMetadata = databases.metadata.get(toMetadataKey(indexName))

  if (assertReady && meta?.state !== `ready`) {
    throw new Error(
      `Index ${indexName} is not ready yet. State: ${meta?.state ?? `unknown`}`
    )
  }
  return meta
}

async function doCreateIndex(
  context: IIndexingContext,
  typeName: string,
  indexFields: IndexFields
): Promise<IIndexMetadata> {
  const { datastore, databases } = context
  const { indexes, metadata } = databases
  const indexName = buildIndexName(typeName, indexFields)

  const label = `Indexing ${indexName}`
  console.time(label)

  
  const resolvedNodes = store.getState().resolvedNodesCache.get(typeName)

  
  
  const stats: IIndexMetadata["stats"] = {
    maxKeysPerItem: 0,
    keyCount: 0,
    itemCount: 0,
  }
  const indexMetadata: IIndexMetadata = {
    state: `building`,
    typeName,
    keyFields: [...indexFields],
    multiKeyFields: [],
    keyPrefix: indexName, 
    stats,
  }

  try {
    let i = 0
    for (const node of datastore.iterateNodesByType(typeName)) {
      
      
      const resolvedFields = resolvedNodes?.get(node.id)
      const { keys, multiKeyFields } = prepareIndexKeys(
        node,
        resolvedFields,
        indexName,
        indexFields
      )
      stats.keyCount += keys.length
      stats.itemCount++
      stats.maxKeysPerItem = Math.max(stats.maxKeysPerItem, keys.length)
      indexMetadata.multiKeyFields.push(...multiKeyFields)

      for (const indexKey of keys) {
        
        indexes.put(indexKey, node.id)
      }
      if (++i % 5000 === 0) {
        
        await new Promise(resolve => setTimeout(resolve, 3))
      }
    }
    indexMetadata.state = `ready`
    indexMetadata.multiKeyFields = [...new Set(indexMetadata.multiKeyFields)]

    await metadata.put(toMetadataKey(indexName), indexMetadata)
    console.timeEnd(label)

    return indexMetadata
  } catch (e) {
    indexMetadata.state = `error`
    indexMetadata.error = String(e)
    await metadata.put(toMetadataKey(indexName), indexMetadata)
    throw e
  }
}


function prepareIndexKeys(
  node: IGatsbyNode,
  resolvedFields: { [field: string]: unknown } | undefined,
  indexName: string,
  indexFields: IndexFields
): { keys: Array<IndexKey>; multiKeyFields: Array<string> } {
  
  const indexKeyElements: Array<Array<IndexFieldValue>> = []
  const multiKeyFields: Array<string> = []

  indexKeyElements.push([indexName])
  for (const dottedField of indexFields.keys()) {
    const fieldValue = resolveFieldValue(dottedField, node, resolvedFields)
    let indexFieldValue = jsValueToLmdbKey(fieldValue)

    
    if (typeof indexFieldValue === `undefined`) {
      const path = `${node.internal.type}.${dottedField} (id: ${node.id})`
      throw new Error(`Bad value at ${path}: ${inspect(fieldValue)}`)
    }
    indexFieldValue = Array.isArray(indexFieldValue)
      ? indexFieldValue.flat() 
      : [indexFieldValue]

    indexKeyElements.push(indexFieldValue)

    if (indexFieldValue.length > 1) {
      multiKeyFields.push(dottedField)
    }
  }
  indexKeyElements.push([node.internal.counter])

  return { keys: cartesianProduct(...indexKeyElements), multiKeyFields }
}

async function lockIndex(
  context: IIndexingContext,
  indexName: string
): Promise<void> {
  const { metadata } = context.databases
  const indexKey = toMetadataKey(indexName)

  const justLocked = await metadata.ifNoExists(indexKey, () => {
    metadata.put(indexKey, null)
  })
  if (!justLocked) {
    throw new Error(`Index is already locked`)
  }
}

async function indexReady(
  context: IIndexingContext,
  indexName: string
): Promise<IIndexMetadata> {
  return new Promise((resolve, reject) => {
    const { metadata } = context.databases

    let retries = 0
    let timeout = 16
    function poll(): void {
      const indexMetadata = metadata.get(toMetadataKey(indexName))
      if (indexMetadata?.state === `ready`) {
        resolve(indexMetadata)
        return
      }
      if (retries++ > 1000) {
        reject(new Error(`Index ${indexName} is locked for too long`))
        return
      }
      setTimeout(poll, timeout)
      timeout = Math.min(200, timeout * 1.5)
    }
    poll()
  })
}


function buildIndexName(typeName: string, fields: IndexFields): string {
  const tokens: Array<string> = [typeName]

  for (const [field, sortDirection] of fields) {
    tokens.push(`${field}:${sortDirection}`)
  }

  return tokens.join(`/`)
}

function toMetadataKey(indexName: string): string {
  return `index:${indexName}`
}

function jsValueToLmdbKey(value: unknown): IndexFieldValue | undefined {
  if (
    typeof value === `number` ||
    typeof value === `string` ||
    typeof value === `boolean` ||
    value === null
  ) {
    return value
  }
  if (typeof value === `undefined`) {
    
    
    
    
    
    return undefinedSymbol
  }
  if (Array.isArray(value)) {
    const result: Array<IndexFieldValue> = []
    for (const item of value) {
      const lmdbKey = jsValueToLmdbKey(item)
      if (typeof lmdbKey === `undefined`) {
        return undefined 
      }
      result.push(lmdbKey)
    }
    return result
  }
  
  if (typeof value === `object`) {
    return JSON.stringify(value)
  }
  return undefined
}
