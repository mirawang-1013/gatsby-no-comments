import { IGatsbyNode } from "../../redux/types"
import {
  IDbQueryElemMatch,
  FilterValue,
  FilterValueNullable,
  objectToDottedField,
} from "../common/query"
import { getDataStore, getNode } from "../"
import _ from "lodash"
import { getValueAt } from "../../utils/get-value-at"
import { getResolvedFields } from "../../schema/utils"



export type FilterOp =
  | "$eq"
  | "$ne"
  | "$lt"
  | "$lte"
  | "$gt"
  | "$gte"
  | "$in"
  | "$nin"
  | "$regex" 

export type FilterCacheKey = string
type GatsbyNodeID = string

export interface IGatsbyNodePartial {
  id: GatsbyNodeID
  internal: {
    type: string
    counter: number
  }
  gatsbyNodePartialInternalData: {
    indexFields: Set<string>
  }
  [k: string]: any
}

const nodeIdToIdentifierMap = new Map<
  GatsbyNodeID,
  WeakRef<IGatsbyNodePartial>
>()


export const getGatsbyNodePartial = (
  node: IGatsbyNode | IGatsbyNodePartial,
  indexFields: Array<string>,
  resolvedFields: Record<string, any>
): IGatsbyNodePartial => {
  
  const cacheKey = `${node.id}_____${node.internal.counter}`
  let derefPartial: IGatsbyNodePartial | undefined = undefined
  if (nodeIdToIdentifierMap.has(cacheKey)) {
    derefPartial = nodeIdToIdentifierMap.get(cacheKey)?.deref()

    
    if (
      derefPartial &&
      _.every(
        indexFields.map(field =>
          derefPartial!.gatsbyNodePartialInternalData.indexFields.has(field)
        )
      )
    ) {
      return derefPartial
    }
  }

  
  
  const dottedFields = {}
  const fieldsToStore = derefPartial
    ? new Set([
        ...derefPartial.gatsbyNodePartialInternalData.indexFields,
        ...indexFields,
      ])
    : new Set(indexFields)

  const sortFieldIds = getSortFieldIdentifierKeys(
    [...fieldsToStore],
    resolvedFields
  )
  let fullNodeObject: IGatsbyNode | undefined =
    node.gatsbyNodePartialInternalData ? undefined : (node as IGatsbyNode)
  let resolvedNodeFields

  for (const dottedField of sortFieldIds) {
    if (dottedField in node) {
      dottedFields[dottedField] = node[dottedField]
    } else {
      if (dottedField.startsWith(`__gatsby_resolved.`)) {
        if (!resolvedNodeFields) {
          resolvedNodeFields = getResolvedFields(node)
        }

        dottedFields[dottedField] = getValueAt(
          resolvedNodeFields,
          dottedField.slice(`__gatsby_resolved.`.length)
        )
      } else {
        
        
        if (!fullNodeObject) {
          fullNodeObject = getNode(node.id)!
        }
        dottedFields[dottedField] = getValueAt(fullNodeObject, dottedField)
      }
    }
  }

  
  const partial = Object.assign(dottedFields, {
    id: node.id,
    internal: {
      counter: node.internal.counter,
      type: node.internal.type,
    },
    gatsbyNodePartialInternalData: {
      indexFields: fieldsToStore,
    },
  })

  
  nodeIdToIdentifierMap.set(cacheKey, new WeakRef<IGatsbyNodePartial>(partial))

  return partial
}

const sortByIds = (a: IGatsbyNodePartial, b: IGatsbyNodePartial): number =>
  a.internal.counter - b.internal.counter

export interface IFilterCache {
  op: FilterOp
  
  
  
  
  
  
  
  byValue: Map<FilterValueNullable, Array<IGatsbyNodePartial>>
  meta: {
    
    nodesUnordered?: Array<IGatsbyNodePartial>
    
    orderedByCounter?: Array<IGatsbyNodePartial>
    
    valuesAsc?: Array<FilterValue>
    
    nodesByValueAsc?: Array<IGatsbyNodePartial>
    
    valueRangesAsc?: Map<FilterValue, [number, number]>
    
    valuesDesc?: Array<FilterValue>
    
    nodesByValueDesc?: Array<IGatsbyNodePartial>
    
    valueRangesDesc?: Map<FilterValue, [number, number]>
  }
}
export type FiltersCache = Map<FilterCacheKey, IFilterCache>

export function postIndexingMetaSetup(
  filterCache: IFilterCache,
  op: FilterOp
): void {
  
  
  for (const bucket of filterCache.byValue) {
    bucket[1].sort(sortByIds)
  }

  if (op === `$ne` || op === `$nin`) {
    postIndexingMetaSetupNeNin(filterCache)
  } else if ([`$lt`, `$lte`, `$gt`, `$gte`].includes(op)) {
    postIndexingMetaSetupLtLteGtGte(filterCache, op)
  }
}

function postIndexingMetaSetupNeNin(filterCache: IFilterCache): void {
  
  
  
  
  
  
  
  
  
  
  

  const arr: Array<IGatsbyNodePartial> = []
  filterCache.meta.nodesUnordered = arr
  filterCache.byValue.forEach(v => {
    v.forEach(nodeId => {
      arr.push(nodeId)
    })
  })
}

function postIndexingMetaSetupLtLteGtGte(
  filterCache: IFilterCache,
  op: FilterOp
): void {
  
  
  
  

  const entriesNullable: Array<
    [FilterValueNullable, Array<IGatsbyNodePartial>]
  > = [...filterCache.byValue.entries()]

  
  
  const entries: Array<[FilterValue, Array<IGatsbyNodePartial>]> =
    entriesNullable.filter(([v]) => v != null) as Array<
      [FilterValue, Array<IGatsbyNodePartial>]
    >

  
  
  
  
  
  
  
  
  
  
  
  
  
  if (op === `$lt` || op === `$lte`) {
    
    entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  } else if (op === `$gt` || op === `$gte`) {
    
    entries.sort(([a], [b]) => (a > b ? -1 : a < b ? 1 : 0))
  }

  const orderedNodes: Array<IGatsbyNodePartial> = []
  const orderedValues: Array<FilterValue> = []
  const offsets: Map<FilterValue, [number, number]> = new Map()
  entries.forEach(([v, bucket]: [FilterValue, Array<IGatsbyNodePartial>]) => {
    
    
    
    offsets.set(v, [orderedNodes.length, orderedNodes.length + bucket.length])
    
    
    bucket.forEach(node => orderedNodes.push(node))
    orderedValues.push(v)
  })

  if (op === `$lt` || op === `$lte`) {
    filterCache.meta.valuesAsc = orderedValues
    filterCache.meta.nodesByValueAsc = orderedNodes
    
    
    
    filterCache.meta.valueRangesAsc = offsets
  } else if (op === `$gt` || op === `$gte`) {
    filterCache.meta.valuesDesc = orderedValues
    filterCache.meta.nodesByValueDesc = orderedNodes
    
    
    
    filterCache.meta.valueRangesDesc = offsets
  }
}


export const ensureIndexByQuery = (
  op: FilterOp,
  filterCacheKey: FilterCacheKey,
  filterPath: Array<string>,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  indexFields: Array<string>,
  resolvedFields: Record<string, any>
): void => {
  const filterCache: IFilterCache = {
    op,
    byValue: new Map<FilterValueNullable, Array<IGatsbyNodePartial>>(),
    meta: {},
  } as IFilterCache
  filtersCache.set(filterCacheKey, filterCache)

  
  
  

  if (nodeTypeNames.length === 1) {
    getDataStore()
      .iterateNodesByType(nodeTypeNames[0])
      .forEach(node => {
        addNodeToFilterCache({
          node,
          chain: filterPath,
          filterCache,
          indexFields,
          resolvedFields,
        })
      })
  } else {
    
    
    getDataStore()
      .iterateNodes()
      .forEach(node => {
        if (!nodeTypeNames.includes(node.internal.type)) {
          return
        }

        addNodeToFilterCache({
          node,
          chain: filterPath,
          filterCache,
          indexFields,
          resolvedFields,
        })
      })
  }

  postIndexingMetaSetup(filterCache, op)
}

export function ensureEmptyFilterCache(
  filterCacheKey,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  indexFields: Array<string>,
  resolvedFields: Record<string, any>
): void {
  
  
  

  const orderedByCounter: Array<IGatsbyNodePartial> = []

  filtersCache.set(filterCacheKey, {
    op: `$eq`, 
    byValue: new Map<FilterValueNullable, Array<IGatsbyNodePartial>>(),
    meta: {
      orderedByCounter, 
    },
  })

  if (nodeTypeNames.length === 1) {
    getDataStore()
      .iterateNodesByType(nodeTypeNames[0])
      .forEach(node => {
        orderedByCounter.push(
          getGatsbyNodePartial(node, indexFields, resolvedFields)
        )
      })
  } else {
    
    
    getDataStore()
      .iterateNodes()
      .forEach(node => {
        if (nodeTypeNames.includes(node.internal.type)) {
          orderedByCounter.push(
            getGatsbyNodePartial(node, indexFields, resolvedFields)
          )
        }
      })
  }

  
  
  orderedByCounter.sort(sortByIds)
}

function addNodeToFilterCache({
  node,
  chain,
  filterCache,
  indexFields,
  resolvedFields,
  valueOffset = node,
}: {
  node: IGatsbyNode
  chain: Array<string>
  filterCache: IFilterCache
  indexFields: Array<string>
  resolvedFields: Record<string, any>
  valueOffset?: any
}): void {
  
  
  let v = valueOffset as any
  let i = 0
  while (i < chain.length && v) {
    const nextProp = chain[i++]
    if (i === 1 && nextProp === `__gatsby_resolved`) {
      v = getResolvedFields(v)
    } else {
      v = v[nextProp]
    }
  }

  if (
    (typeof v !== `string` &&
      typeof v !== `number` &&
      typeof v !== `boolean` &&
      v !== null) ||
    i !== chain.length
  ) {
    if (i === chain.length && Array.isArray(v)) {
      
      
      

      v.forEach(v =>
        markNodeForValue(filterCache, node, v, indexFields, resolvedFields)
      )

      return
    }

    
    
    
    
    v = undefined
  }

  markNodeForValue(filterCache, node, v, indexFields, resolvedFields)
}

function markNodeForValue(
  filterCache: IFilterCache,
  node: IGatsbyNode,
  value: FilterValueNullable,
  indexFields: Array<string>,
  resolvedFields: Record<string, any>
): void {
  let arr = filterCache.byValue.get(value)
  if (!arr) {
    arr = []
    filterCache.byValue.set(value, arr)
  }

  const partial = getGatsbyNodePartial(node, indexFields, resolvedFields)
  if (!arr.includes(partial)) {
    arr.push(partial)
  }
}

export const ensureIndexByElemMatch = (
  op: FilterOp,
  filterCacheKey: FilterCacheKey,
  filter: IDbQueryElemMatch,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  indexFields: Array<string>,
  resolvedFields: Record<string, any>
): void => {
  
  

  const filterCache: IFilterCache = {
    op,
    byValue: new Map<FilterValueNullable, Array<IGatsbyNodePartial>>(),
    meta: {},
  } as IFilterCache
  filtersCache.set(filterCacheKey, filterCache)

  if (nodeTypeNames.length === 1) {
    getDataStore()
      .iterateNodesByType(nodeTypeNames[0])
      .forEach(node => {
        addNodeToBucketWithElemMatch({
          node,
          valueAtCurrentStep: node,
          filter,
          filterCache,
          indexFields,
          resolvedFields,
        })
      })
  } else {
    
    getDataStore()
      .iterateNodes()
      .forEach(node => {
        if (!nodeTypeNames.includes(node.internal.type)) {
          return
        }

        addNodeToBucketWithElemMatch({
          node,
          valueAtCurrentStep: node,
          filter,
          filterCache,
          indexFields,
          resolvedFields,
        })
      })
  }

  postIndexingMetaSetup(filterCache, op)
}

function addNodeToBucketWithElemMatch({
  node,
  valueAtCurrentStep, 
  filter,
  filterCache,
  indexFields,
  resolvedFields,
}: {
  node: IGatsbyNode
  valueAtCurrentStep: any 
  filter: IDbQueryElemMatch
  filterCache: IFilterCache
  indexFields: Array<string>
  resolvedFields: Record<string, any>
}): void {
  const { path, nestedQuery } = filter

  
  let i = 0
  while (i < path.length && valueAtCurrentStep) {
    const nextProp = path[i++]
    if (i === 1 && nextProp === `__gatsby_resolved`) {
      valueAtCurrentStep = getResolvedFields(valueAtCurrentStep)
    } else {
      valueAtCurrentStep = valueAtCurrentStep[nextProp]
    }
  }

  if (path.length !== i) {
    
    return
  }

  
  if (!Array.isArray(valueAtCurrentStep)) {
    
    valueAtCurrentStep = [valueAtCurrentStep]
  }

  
  
  
  
  valueAtCurrentStep.forEach(elem => {
    if (nestedQuery.type === `elemMatch`) {
      addNodeToBucketWithElemMatch({
        node,
        valueAtCurrentStep: elem,
        filter: nestedQuery,
        filterCache,
        indexFields,
        resolvedFields,
      })
    } else {
      
      addNodeToFilterCache({
        node,
        chain: nestedQuery.path,
        filterCache,
        indexFields,
        resolvedFields,
        valueOffset: elem,
      })
    }
  })
}

const binarySearchAsc = (
  values: Array<FilterValue>, 
  needle: FilterValue
): [number, number] | undefined => {
  let min = 0
  let max = values.length - 1
  let pivot = Math.floor(values.length / 2)
  while (min <= max) {
    const value = values[pivot]
    if (needle < value) {
      
      
      max = pivot
    } else if (needle > value) {
      
      
      min = pivot
    } else {
      
      
      return [pivot, pivot]
    }

    if (max - min <= 1) {
      
      
      return [min, max]
    }

    pivot = min + Math.floor((max - min) / 2)
  }

  
  return undefined
}
const binarySearchDesc = (
  values: Array<FilterValue>, 
  needle: FilterValue
): [number, number] | undefined => {
  let min = 0
  let max = values.length - 1
  let pivot = Math.floor(values.length / 2)
  while (min <= max) {
    const value = values[pivot]
    if (needle < value) {
      
      
      min = pivot
    } else if (needle > value) {
      
      
      max = pivot
    } else {
      
      
      return [pivot, pivot]
    }

    if (max - min <= 1) {
      
      
      return [min, max]
    }

    pivot = min + Math.floor((max - min) / 2)
  }

  
  return undefined
}


export const getNodesFromCacheByValue = (
  filterCacheKey: FilterCacheKey,
  filterValue: FilterValueNullable,
  filtersCache: FiltersCache,
  wasElemMatch
): Array<IGatsbyNodePartial> | undefined => {
  const filterCache = filtersCache.get(filterCacheKey)
  if (!filterCache) {
    return undefined
  }

  const op = filterCache.op

  if (op === `$eq`) {
    

    if (filterValue == null) {
      
      
      

      const arrNull = filterCache.byValue.get(null) ?? []
      const arrUndef = filterCache.byValue.get(undefined) ?? []

      
      
      return unionNodesByCounter(arrNull, arrUndef)
    }

    return filterCache.byValue.get(filterValue)
  }

  if (op === `$in`) {
    if (!Array.isArray(filterValue)) {
      throw new Error("The argument to the `in` comparator should be an array")
    }
    const filterValueArr: Array<FilterValueNullable> = filterValue

    const set: Set<IGatsbyNodePartial> = new Set()

    
    
    
    filterValueArr.forEach((v: FilterValueNullable) =>
      filterCache.byValue.get(v)?.forEach(v => set.add(v))
    )

    const arr = [...set] 
    arr.sort(sortByIds)

    
    if (filterValueArr.includes(null)) {
      
      
      const nodes = filterCache.byValue.get(undefined)
      if (nodes) {
        
        return unionNodesByCounter(nodes, arr)
      }
    }

    
    if (wasElemMatch) {
      expensiveDedupeInline(arr)
    }

    return arr
  }

  if (op === `$nin`) {
    
    

    if (!Array.isArray(filterValue)) {
      throw new Error(`The $nin operator expects an array as value`)
    }

    const values: Set<FilterValueNullable> = new Set(filterValue)
    const set = new Set(filterCache.meta.nodesUnordered)

    
    values.forEach(filterValue => {
      removeBucketFromSet(filterValue, filterCache, set)
    })

    
    
    return [...set].sort(sortByIds)
  }

  if (op === `$ne`) {
    const set = new Set(filterCache.meta.nodesUnordered)

    removeBucketFromSet(filterValue, filterCache, set)

    
    
    return [...set].sort(sortByIds)
  }

  if (op === `$regex`) {
    
    

    
    

    if (!(filterValue instanceof RegExp)) {
      throw new Error(
        `The value for the $regex comparator must be an instance of RegExp`
      )
    }
    const regex = filterValue

    const arr: Array<IGatsbyNodePartial> = []
    filterCache.byValue.forEach((nodes, value) => {
      
      
      if (value !== undefined && regex.test(String(value))) {
        nodes.forEach(node => arr.push(node))
      }
    })

    
    

    arr.sort(sortByIds)

    
    if (wasElemMatch) {
      expensiveDedupeInline(arr)
    }

    return arr
  }

  if (filterValue == null) {
    if (op === `$lt` || op === `$gt`) {
      
      return undefined
    }

    
    
    return filterCache.byValue.get(filterValue)
  }

  if (Array.isArray(filterValue)) {
    throw new Error(
      "Array is an invalid filter value for the `" + op + "` comparator"
    )
  }

  if (filterValue instanceof RegExp) {
    
    
    throw new Error(
      `A RegExp instance is only valid for $regex and $glob comparators`
    )
  }

  if (op === `$lt`) {
    
    

    const ranges = filterCache.meta.valueRangesAsc
    const nodes = filterCache.meta.nodesByValueAsc

    const range = ranges!.get(filterValue)
    if (range) {
      const arr = nodes!.slice(0, range[0])
      arr.sort(sortByIds)
      
      if (wasElemMatch) {
        expensiveDedupeInline(arr)
      }
      return arr
    }

    
    
    

    
    const values = filterCache.meta.valuesAsc as Array<FilterValue>
    
    
    const point = binarySearchAsc(values, filterValue)
    if (!point) {
      return undefined
    }
    const [pivotMin, pivotMax] = point

    
    
    
    let pivotValue = values[pivotMax]
    if (pivotValue > filterValue) {
      pivotValue = values[pivotMin]
    }

    
    
    

    const [exclPivot, inclPivot] = ranges!.get(pivotValue) as [number, number]

    
    
    const until = pivotValue < filterValue ? inclPivot : exclPivot
    const arr = nodes!.slice(0, until)
    arr.sort(sortByIds)
    
    if (wasElemMatch) {
      expensiveDedupeInline(arr)
    }
    return arr
  }

  if (op === `$lte`) {
    
    

    const ranges = filterCache.meta.valueRangesAsc
    const nodes = filterCache.meta.nodesByValueAsc

    const range = ranges!.get(filterValue)
    if (range) {
      const arr = nodes!.slice(0, range[1])
      arr.sort(sortByIds)
      
      if (wasElemMatch) {
        expensiveDedupeInline(arr)
      }
      return arr
    }

    
    
    

    
    const values = filterCache.meta.valuesAsc as Array<FilterValue>
    
    
    const point = binarySearchAsc(values, filterValue)
    if (!point) {
      return undefined
    }
    const [pivotMin, pivotMax] = point

    
    
    
    let pivotValue = values[pivotMax]
    if (pivotValue > filterValue) {
      pivotValue = values[pivotMin]
    }

    
    
    

    const [exclPivot, inclPivot] = ranges!.get(pivotValue) as [number, number]

    
    
    const until = pivotValue <= filterValue ? inclPivot : exclPivot
    const arr = nodes!.slice(0, until)
    arr.sort(sortByIds)
    
    if (wasElemMatch) {
      expensiveDedupeInline(arr)
    }
    return arr
  }

  if (op === `$gt`) {
    
    

    const ranges = filterCache.meta.valueRangesDesc
    const nodes = filterCache.meta.nodesByValueDesc

    const range = ranges!.get(filterValue)
    if (range) {
      const arr = nodes!.slice(0, range[0]).reverse()
      arr.sort(sortByIds)
      
      if (wasElemMatch) {
        expensiveDedupeInline(arr)
      }
      return arr
    }

    
    
    

    
    const values = filterCache.meta.valuesDesc as Array<FilterValue>
    
    
    const point = binarySearchDesc(values, filterValue)
    if (!point) {
      return undefined
    }
    const [pivotMin, pivotMax] = point

    
    
    
    let pivotValue = values[pivotMax]
    if (pivotValue < filterValue) {
      pivotValue = values[pivotMin]
    }

    
    
    

    const [exclPivot, inclPivot] = ranges!.get(pivotValue) as [number, number]

    
    
    const until = pivotValue > filterValue ? inclPivot : exclPivot
    const arr = nodes!.slice(0, until).reverse()
    arr.sort(sortByIds)
    
    if (wasElemMatch) {
      expensiveDedupeInline(arr)
    }
    return arr
  }

  if (op === `$gte`) {
    
    

    const ranges = filterCache.meta.valueRangesDesc
    const nodes = filterCache.meta.nodesByValueDesc

    const range = ranges!.get(filterValue)
    if (range) {
      const arr = nodes!.slice(0, range[1]).reverse()
      arr.sort(sortByIds)
      
      if (wasElemMatch) {
        expensiveDedupeInline(arr)
      }
      return arr
    }

    
    
    

    
    const values = filterCache.meta.valuesDesc as Array<FilterValue>
    
    
    const point = binarySearchDesc(values, filterValue)
    if (!point) {
      return undefined
    }
    const [pivotMin, pivotMax] = point

    
    
    
    let pivotValue = values[pivotMax]
    if (pivotValue < filterValue) {
      pivotValue = values[pivotMin]
    }

    
    
    

    const [exclPivot, inclPivot] = ranges!.get(pivotValue) as [number, number]

    
    
    const until = pivotValue >= filterValue ? inclPivot : exclPivot
    const arr = nodes!.slice(0, until).reverse()
    arr.sort(sortByIds)
    
    if (wasElemMatch) {
      expensiveDedupeInline(arr)
    }
    return arr
  }

  
  return undefined
}

function removeBucketFromSet(
  filterValue: FilterValueNullable,
  filterCache: IFilterCache,
  set: Set<IGatsbyNodePartial>
): void {
  if (filterValue === null) {
    
    
    let cache = filterCache.byValue.get(undefined)
    if (cache) cache.forEach(node => set.delete(node))
    cache = filterCache.byValue.get(null)
    if (cache) cache.forEach(node => set.delete(node))
  } else {
    
    
    const cache = filterCache.byValue.get(filterValue)
    if (cache) cache.forEach(node => set.delete(node))
  }
}


export function intersectNodesByCounter(
  a: Array<IGatsbyNodePartial>,
  b: Array<IGatsbyNodePartial>
): Array<IGatsbyNodePartial> {
  let pointerA = 0
  let pointerB = 0
  
  const result: Array<IGatsbyNodePartial> = []
  const maxA = a.length
  const maxB = b.length
  let lastAdded: IGatsbyNodePartial | undefined = undefined 

  while (pointerA < maxA && pointerB < maxB) {
    const counterA = a[pointerA].internal.counter
    const counterB = b[pointerB].internal.counter

    if (counterA < counterB) {
      pointerA++
    } else if (counterA > counterB) {
      pointerB++
    } else {
      if (a[pointerA].id !== b[pointerB].id) {
        throw new Error(
          `Invariant violation: inconsistent node counters detected`
        )
      }
      
      
      
      
      if (lastAdded !== a[pointerA]) {
        result.push(a[pointerA])
        lastAdded = a[pointerA]
      }
      pointerA++
      pointerB++
    }
  }

  return result
}


export function unionNodesByCounter(
  a: Array<IGatsbyNodePartial>,
  b: Array<IGatsbyNodePartial>
): Array<IGatsbyNodePartial> {
  
  const arr: Array<IGatsbyNodePartial> = []
  let lastAdded: IGatsbyNodePartial | undefined = undefined 

  let pointerA = 0
  let pointerB = 0
  const maxA = a.length
  const maxB = b.length

  while (pointerA < maxA && pointerB < maxB) {
    const counterA = a[pointerA].internal.counter
    const counterB = b[pointerB].internal.counter

    if (counterA < counterB) {
      if (lastAdded !== a[pointerA]) {
        arr.push(a[pointerA])
        lastAdded = a[pointerA]
      }
      pointerA++
    } else if (counterA > counterB) {
      if (lastAdded !== b[pointerB]) {
        arr.push(b[pointerB])
        lastAdded = b[pointerB]
      }
      pointerB++
    } else {
      if (lastAdded !== a[pointerA]) {
        arr.push(a[pointerA])
        lastAdded = a[pointerA]
      }
      pointerA++
      pointerB++
    }
  }

  while (pointerA < maxA) {
    if (lastAdded !== a[pointerA]) {
      arr.push(a[pointerA])
      lastAdded = a[pointerA]
    }
    pointerA++
  }

  while (pointerB < maxB) {
    if (lastAdded !== b[pointerB]) {
      arr.push(b[pointerB])
      lastAdded = b[pointerB]
    }
    pointerB++
  }

  return arr
}

function expensiveDedupeInline(arr: Array<IGatsbyNodePartial>): void {
  
  
  
  let prev: IGatsbyNodePartial | undefined = undefined

  

  let j = 0
  for (let i = 0; i < arr.length; ++i) {
    const node = arr[i]
    if (node !== prev) {
      
      if (i !== j) {
        arr[j] = node
      }
      ++j
      prev = node
    }
  }
  arr.length = j
}

export function getSortFieldIdentifierKeys(
  indexFields: Array<string>,
  resolvedFields: Record<string, any>
): Array<string> {
  const dottedFields = objectToDottedField(resolvedFields)
  const dottedFieldKeys = Object.keys(dottedFields)
  const fieldKeys = indexFields.map(field => {
    if (
      dottedFields[field] ||
      dottedFieldKeys.some(key => field.startsWith(key))
    ) {
      return `__gatsby_resolved.${field}`
    } else {
      return field
    }
  })

  return fieldKeys
}
