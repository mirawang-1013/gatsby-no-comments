import { GatsbyIterable } from "../../common/iterable"
import {
  DbComparator,
  DbComparatorValue,
  DbQuery,
  dbQueryToDottedField,
  getFilterStatement,
  IDbFilterStatement,
  sortBySpecificity,
} from "../../common/query"
import { IDataStore, ILmdbDatabases, NodeId } from "../../types"
import {
  IIndexMetadata,
  IndexFieldValue,
  IndexKey,
  undefinedSymbol,
} from "./create-index"
import { cartesianProduct, matchesFilter } from "./common"
import { inspect } from "util"


export const BinaryInfinityNegative = Buffer.from([0])
export const BinaryInfinityPositive = String.fromCharCode(255).repeat(4)

type RangeEdgeAfter = [IndexFieldValue, typeof BinaryInfinityPositive]
type RangeEdgeBefore = [typeof undefinedSymbol, IndexFieldValue]
type RangeValue =
  | IndexFieldValue
  | RangeEdgeAfter
  | RangeEdgeBefore
  | typeof BinaryInfinityPositive
  | typeof BinaryInfinityNegative
type RangeBoundary = Array<RangeValue>

export interface IIndexEntry {
  key: IndexKey
  value: NodeId
}

interface IIndexRange {
  start: RangeBoundary
  end: RangeBoundary
}

enum ValueEdges {
  BEFORE = -1,
  EQ = 0,
  AFTER = 1,
}

export interface IFilterArgs {
  datastore: IDataStore
  databases: ILmdbDatabases
  dbQueries: Array<DbQuery>
  indexMetadata: IIndexMetadata
  limit?: number
  skip?: number
  reverse?: boolean
}

interface IFilterContext extends IFilterArgs {
  usedLimit: number | undefined
  usedSkip: number
  usedQueries: Set<DbQuery>
}

export interface IFilterResult {
  entries: GatsbyIterable<IIndexEntry>
  usedQueries: Set<DbQuery>
  usedLimit: number | undefined
  usedSkip: number
}

interface ILmdbStoreRangeOptions {
  start?: any
  end?: any
  limit?: number | undefined
  offset?: number | undefined
  revers?: boolean
  snapshot?: boolean
}

export function filterUsingIndex(args: IFilterArgs): IFilterResult {
  const context = createFilteringContext(args)
  const ranges = getIndexRanges(context)

  let entries =
    ranges.length > 0
      ? performRangeScan(context, ranges)
      : performFullScan(context)

  if (context.usedQueries.size !== args.dbQueries.length) {
    
    entries = narrowResultsIfPossible(context, entries)
  }
  if (isMultiKeyIndex(context) && needsDeduplication(context)) {
    entries = entries.deduplicate(getIdentifier)
  }
  return {
    entries,
    usedQueries: context.usedQueries,
    usedLimit: context.usedLimit,
    usedSkip: context.usedSkip,
  }
}

export function countUsingIndexOnly(args: IFilterArgs): number {
  const context = createFilteringContext(args)
  const {
    databases: { indexes },
    dbQueries,
    indexMetadata: { keyPrefix },
  } = args

  const ranges = getIndexRanges(context)

  if (context.usedQueries.size !== dbQueries.length) {
    throw new Error(`Cannot count using index only`)
  }
  if (isMultiKeyIndex(context) && needsDeduplication(context)) {
    throw new Error(`Cannot count using MultiKey index.`)
  }
  if (ranges.length === 0) {
    const range: ILmdbStoreRangeOptions = {
      start: [keyPrefix],
      end: [getValueEdgeAfter(keyPrefix)],
      snapshot: false,
    }
    return indexes.getKeysCount(range)
  }
  let count = 0
  for (let { start, end } of ranges) {
    start = [keyPrefix, ...start]
    end = [keyPrefix, ...end]
    
    const range: ILmdbStoreRangeOptions = { start, end, snapshot: false }
    count += indexes.getKeysCount(range)
  }
  return count
}

function createFilteringContext(args: IFilterArgs): IFilterContext {
  return {
    ...args,
    usedLimit: undefined,
    usedSkip: 0,
    usedQueries: new Set<DbQuery>(),
  }
}

function isMultiKeyIndex(context: IFilterContext): boolean {
  return context.indexMetadata.multiKeyFields.length > 0
}

function needsDeduplication(context: IFilterContext): boolean {
  if (!isMultiKeyIndex(context)) {
    return false
  }
  
  const fieldsWithAppliedEq = new Set<string>()
  context.usedQueries.forEach(q => {
    const filter = getFilterStatement(q)
    if (filter.comparator === DbComparator.EQ) {
      fieldsWithAppliedEq.add(dbQueryToDottedField(q))
    }
  })
  return context.indexMetadata.multiKeyFields.some(
    fieldName => !fieldsWithAppliedEq.has(fieldName)
  )
}

function performRangeScan(
  context: IFilterContext,
  ranges: Array<IIndexRange>
): GatsbyIterable<IIndexEntry> {
  const {
    indexMetadata: { keyPrefix, stats },
    reverse,
  } = context

  let { limit, skip: offset = 0 } = context

  if (context.dbQueries.length !== context.usedQueries.size) {
    
    limit = undefined
    offset = 0
  }
  if (ranges.length > 1) {
    
    
    
    
    
    
    limit = typeof limit !== `undefined` ? offset + limit : undefined
    offset = 0
  }
  if (limit && isMultiKeyIndex(context) && needsDeduplication(context)) {
    
    
    limit *= stats.maxKeysPerItem
  }

  
  const lmdbRanges: Array<ILmdbStoreRangeOptions> = []
  for (let { start, end } of ranges) {
    start = [keyPrefix, ...start]
    end = [keyPrefix, ...end]
    const range = !reverse
      ? { start, end, limit, offset, snapshot: false }
      : { start: end, end: start, limit, offset, reverse, snapshot: false }

    lmdbRanges.push(range)
  }
  context.usedLimit = limit
  context.usedSkip = offset
  return new GatsbyIterable(() => traverseRanges(context, lmdbRanges))
}

function performFullScan(context: IFilterContext): GatsbyIterable<IIndexEntry> {
  
  
  
  
  const {
    reverse,
    indexMetadata: { keyPrefix },
  } = context

  let start: RangeBoundary = [keyPrefix, getValueEdgeAfter(undefinedSymbol)]
  let end: RangeBoundary = [getValueEdgeAfter(keyPrefix)]
  let range = !reverse
    ? { start, end, snapshot: false }
    : { start: end, end: start, reverse, snapshot: false }

  const undefinedToEnd = range

  
  end = start
  start = [keyPrefix, null]
  range = !reverse
    ? { start, end, snapshot: false }
    : { start: end, end: start, reverse, snapshot: false }

  const topToUndefined = range

  const ranges: Array<ILmdbStoreRangeOptions> = !reverse
    ? [undefinedToEnd, topToUndefined]
    : [topToUndefined, undefinedToEnd]

  return new GatsbyIterable(() => traverseRanges(context, ranges))
}

function* traverseRanges(
  context: IFilterContext,
  ranges: Array<ILmdbStoreRangeOptions>
): Generator<IIndexEntry> {
  const {
    databases: { indexes },
  } = context

  for (const range of ranges) {
    
    yield* indexes.getRange(range)
  }
}


function narrowResultsIfPossible(
  context: IFilterContext,
  entries: GatsbyIterable<IIndexEntry>
): GatsbyIterable<IIndexEntry> {
  const { indexMetadata, dbQueries, usedQueries } = context

  const indexFields = new Map<string, number>()
  indexMetadata.keyFields.forEach(([fieldName], positionInKey) => {
    
    
    indexFields.set(fieldName, positionInKey + 1)
  })

  type Filter = [filter: IDbFilterStatement, fieldPositionInIndex: number]
  const filtersToApply: Array<Filter> = []

  for (const query of dbQueries) {
    const fieldName = dbQueryToDottedField(query)
    const positionInKey = indexFields.get(fieldName)

    if (typeof positionInKey === `undefined`) {
      
      continue
    }
    if (usedQueries.has(query)) {
      
      continue
    }
    if (isMultiKeyIndex(context) && isNegatedQuery(query)) {
      
      
      
      continue
    }
    const filter = getFilterStatement(query)
    filtersToApply.push([filter, positionInKey])
    usedQueries.add(query)
  }

  return filtersToApply.length === 0
    ? entries
    : entries.filter(({ key }) => {
        for (const [filter, fieldPositionInIndex] of filtersToApply) {
          const value =
            key[fieldPositionInIndex] === undefinedSymbol
              ? undefined
              : key[fieldPositionInIndex]

          if (!matchesFilter(filter, value)) {
            
            return false
          }
        }
        return true
      })
}


function getSupportedQueries(
  context: IFilterContext,
  dbQueries: Array<DbQuery>
): Array<DbQuery> {
  const isSupported = new Set([
    DbComparator.EQ,
    DbComparator.IN,
    DbComparator.GTE,
    DbComparator.LTE,
    DbComparator.GT,
    DbComparator.LT,
    DbComparator.NIN,
    DbComparator.NE,
  ])
  let supportedQueries = dbQueries.filter(query =>
    isSupported.has(getFilterStatement(query).comparator)
  )
  if (isMultiKeyIndex(context)) {
    
    
    
    
    
    
    
    supportedQueries = supportedQueries.filter(query => !isNegatedQuery(query))
  }
  return sortBySpecificity(supportedQueries)
}

function isEqualityQuery(query: DbQuery): boolean {
  const filter = getFilterStatement(query)
  return (
    filter.comparator === DbComparator.EQ ||
    filter.comparator === DbComparator.IN
  )
}

function isNegatedQuery(query: DbQuery): boolean {
  const filter = getFilterStatement(query)
  return (
    filter.comparator === DbComparator.NE ||
    filter.comparator === DbComparator.NIN
  )
}

export function getIndexRanges(context: IFilterContext): Array<IIndexRange> {
  const {
    dbQueries,
    indexMetadata: { keyFields },
  } = context
  const rangeStarts: Array<RangeBoundary> = []
  const rangeEndings: Array<RangeBoundary> = []
  const supportedQueries = getSupportedQueries(context, dbQueries)

  for (const indexFieldInfo of new Map(keyFields)) {
    const query = getMostSpecificQuery(supportedQueries, indexFieldInfo)
    if (!query) {
      
      break
    }
    const result = resolveIndexFieldRanges(context, query, indexFieldInfo)
    rangeStarts.push(result.rangeStarts)
    rangeEndings.push(result.rangeEndings)

    if (!isEqualityQuery(query)) {
      
      
      
      
      break
    }
  }
  if (!rangeStarts.length) {
    return []
  }
  
  
  
  
  
  
  
  
  
  
  
  
  
  for (let i = 0; i < rangeStarts.length - 1; i++) {
    rangeEndings[i] = rangeStarts[i]
  }

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  const rangeStartsProduct = cartesianProduct(...rangeStarts)
  const rangeEndingsProduct = cartesianProduct(...rangeEndings)

  const ranges: Array<IIndexRange> = []
  for (let i = 0; i < rangeStartsProduct.length; i++) {
    ranges.push({
      start: rangeStartsProduct[i],
      end: rangeEndingsProduct[i],
    })
  }
  
  
  return ranges
}

function getFieldQueries(
  queries: Array<DbQuery>,
  fieldName: string
): Array<DbQuery> {
  return queries.filter(q => dbQueryToDottedField(q) === fieldName)
}

function getMostSpecificQuery(
  queries: Array<DbQuery>,
  [indexField]: [fieldName: string, sortDirection: number]
): DbQuery | undefined {
  const fieldQueries = getFieldQueries(queries, indexField)
  
  return fieldQueries[0]
}

function resolveIndexFieldRanges(
  context: IFilterContext,
  query: DbQuery,
  [field, sortDirection]: [fieldName: string, sortDirection: number]
): {
  rangeStarts: RangeBoundary
  rangeEndings: RangeBoundary
} {
  
  
  const rangeStarts: RangeBoundary = []
  const rangeEndings: RangeBoundary = []

  const filter = getFilterStatement(query)

  if (filter.comparator === DbComparator.IN && !Array.isArray(filter.value)) {
    throw new Error("The argument to the `in` predicate should be an array")
  }

  context.usedQueries.add(query)

  switch (filter.comparator) {
    case DbComparator.EQ:
    case DbComparator.IN: {
      const arr = Array.isArray(filter.value)
        ? [...filter.value]
        : [filter.value]

      
      arr.sort((a: any, b: any): number => {
        if (a === b) return 0
        if (sortDirection === 1) return a > b ? 1 : -1
        return a < b ? 1 : -1
      })

      let hasNull = false
      for (const item of new Set(arr)) {
        const value = toIndexFieldValue(item, filter)
        if (value === null) hasNull = true
        rangeStarts.push(value)
        rangeEndings.push(getValueEdgeAfter(value))
      }
      
      if (hasNull) {
        rangeStarts.push(undefinedSymbol)
        rangeEndings.push(getValueEdgeAfter(undefinedSymbol))
      }
      break
    }
    case DbComparator.LT:
    case DbComparator.LTE: {
      if (Array.isArray(filter.value))
        throw new Error(`${filter.comparator} value must not be an array`)

      const value = toIndexFieldValue(filter.value, filter)
      const end =
        filter.comparator === DbComparator.LT ? value : getValueEdgeAfter(value)

      
      const start =
        resolveRangeEdge(context, field, DbComparator.GTE) ??
        resolveRangeEdge(context, field, DbComparator.GT, ValueEdges.AFTER)

      
      
      
      
      
      
      
      
      
      
      
      const rangeHead =
        value === null
          ? BinaryInfinityNegative
          : getValueEdgeAfter(undefinedSymbol)

      rangeStarts.push(start ?? rangeHead)
      rangeEndings.push(end)
      break
    }
    case DbComparator.GT:
    case DbComparator.GTE: {
      if (Array.isArray(filter.value))
        throw new Error(`${filter.comparator} value must not be an array`)

      const value = toIndexFieldValue(filter.value, filter)
      const start =
        filter.comparator === DbComparator.GTE
          ? value
          : getValueEdgeAfter(value)

      
      const end =
        resolveRangeEdge(context, field, DbComparator.LTE, ValueEdges.AFTER) ??
        resolveRangeEdge(context, field, DbComparator.LT)

      const rangeTail =
        value === null ? getValueEdgeAfter(null) : BinaryInfinityPositive

      rangeStarts.push(start)
      rangeEndings.push(end ?? rangeTail)
      break
    }
    case DbComparator.NE:
    case DbComparator.NIN: {
      const arr = Array.isArray(filter.value)
        ? [...filter.value]
        : [filter.value]

      
      arr.sort((a: any, b: any): number => {
        if (a === b) return 0
        if (sortDirection === 1) return a > b ? 1 : -1
        return a < b ? 1 : -1
      })
      const hasNull = arr.some(value => value === null)

      if (hasNull) {
        rangeStarts.push(getValueEdgeAfter(undefinedSymbol))
      } else {
        rangeStarts.push(BinaryInfinityNegative)
      }
      for (const item of new Set(arr)) {
        const value = toIndexFieldValue(item, filter)
        if (value === null) continue 
        rangeEndings.push(value)
        rangeStarts.push(getValueEdgeAfter(value))
      }
      rangeEndings.push(BinaryInfinityPositive)
      break
    }
    default:
      throw new Error(`Unsupported predicate: ${filter.comparator}`)
  }
  return { rangeStarts, rangeEndings }
}

function resolveRangeEdge(
  context: IFilterContext,
  indexField: string,
  predicate: DbComparator,
  edge: ValueEdges = ValueEdges.EQ
): IndexFieldValue | RangeEdgeBefore | RangeEdgeAfter | undefined {
  const fieldQueries = getFieldQueries(context.dbQueries, indexField)
  for (const dbQuery of fieldQueries) {
    if (context.usedQueries.has(dbQuery)) {
      continue
    }
    const filterStatement = getFilterStatement(dbQuery)
    if (filterStatement.comparator !== predicate) {
      continue
    }
    context.usedQueries.add(dbQuery)
    const value = filterStatement.value
    if (Array.isArray(value)) {
      throw new Error(`Range filter ${predicate} should not have array value`)
    }
    if (typeof value === `object` && value !== null) {
      throw new Error(
        `Range filter ${predicate} should not have value of type ${typeof value}`
      )
    }
    if (edge === 0) {
      return value
    }
    return edge < 0 ? getValueEdgeBefore(value) : getValueEdgeAfter(value)
  }
  return undefined
}


function getValueEdgeAfter(value: IndexFieldValue): RangeEdgeAfter {
  return [value, BinaryInfinityPositive]
}
function getValueEdgeBefore(value: IndexFieldValue): RangeEdgeBefore {
  return [undefinedSymbol, value]
}

function toIndexFieldValue(
  filterValue: DbComparatorValue,
  filter: IDbFilterStatement
): IndexFieldValue {
  if (typeof filterValue === `object` && filterValue !== null) {
    throw new Error(
      `Bad filter value for predicate ${filter.comparator}: ${inspect(
        filter.value
      )}`
    )
  }
  return filterValue
}

function getIdentifier(entry: IIndexEntry): number | string {
  const id = entry.key[entry.key.length - 1]
  if (typeof id !== `number` && typeof id !== `string`) {
    const out = inspect(id)
    throw new Error(
      `Last element of index key is expected to be numeric or string id, got ${out}`
    )
  }
  return id
}
