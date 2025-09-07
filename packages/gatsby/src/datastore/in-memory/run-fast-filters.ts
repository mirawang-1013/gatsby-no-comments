import _ from "lodash"
import {
  DbQuery,
  IDbQueryQuery,
  IDbQueryElemMatch,
  IInputQuery,
  FilterValueNullable,
  createDbQueriesFromObject,
  prefixResolvedFields,
  prepareQueryArgs,
} from "../common/query"
import {
  FilterOp,
  FilterCacheKey,
  FiltersCache,
  ensureEmptyFilterCache,
  ensureIndexByQuery,
  ensureIndexByElemMatch,
  getNodesFromCacheByValue,
  intersectNodesByCounter,
  IFilterCache,
  IGatsbyNodePartial,
  getSortFieldIdentifierKeys,
  getGatsbyNodePartial,
} from "./indexing"
import { IGraphQLRunnerStats } from "../../query/types"
import { IRunQueryArgs, IQueryResult } from "../types"
import { GatsbyIterable } from "../common/iterable"
import { getNode } from "../"

export interface IRunFilterArg extends IRunQueryArgs {
  filtersCache: FiltersCache
}

type ISortParameters =
  | {
      fields: Array<string>
      order: Array<boolean | "asc" | "desc" | "ASC" | "DESC">
    }
  | undefined


function createFilterCacheKey(
  typeNames: Array<string>,
  filter: DbQuery | null
): FilterCacheKey {
  
  
  let filterStep = filter
  let comparator = ``
  const paths: Array<string> = []
  while (filterStep) {
    paths.push(...filterStep.path)
    if (filterStep.type === `elemMatch`) {
      const q: IDbQueryElemMatch = filterStep
      filterStep = q.nestedQuery
      
      
      paths.push(`elemMatch`)
    } else {
      const q: IDbQueryQuery = filterStep
      comparator = q.query.comparator
      break
    }
  }

  
  return typeNames.join(`,`) + `/` + paths.join(`,`) + `/` + comparator
}


export function applyFastFilters(
  filters: Array<DbQuery>,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  sortFields: Array<string>,
  resolvedFields: any
): Array<IGatsbyNodePartial> | null {
  if (!filtersCache) {
    
    return null
  }

  const nodesPerValueArrs = getBucketsForFilters(
    filters,
    nodeTypeNames,
    filtersCache,
    sortFields,
    resolvedFields
  )

  if (!nodesPerValueArrs) {
    return null
  }

  if (nodesPerValueArrs.length === 0) {
    return []
  } else {
    
    nodesPerValueArrs.sort((a, b) => b.length - a.length)

    
    

    while (nodesPerValueArrs.length > 1) {
      
      const a = nodesPerValueArrs.pop() as unknown as Array<IGatsbyNodePartial>
      const b = nodesPerValueArrs.pop() as unknown as Array<IGatsbyNodePartial>
      nodesPerValueArrs.push(intersectNodesByCounter(a, b))
    }

    const result = nodesPerValueArrs[0]

    if (result.length === 0) {
      
      return null
    }

    return result
  }
}


function getBucketsForFilters(
  filters: Array<DbQuery>,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  sortFields: Array<string>,
  resolvedFields: any
): Array<Array<IGatsbyNodePartial>> | undefined {
  const nodesPerValueArrs: Array<Array<IGatsbyNodePartial>> = []

  
  const every = filters.every(filter => {
    const filterCacheKey = createFilterCacheKey(nodeTypeNames, filter)
    if (filter.type === `query`) {
      
      const q: IDbQueryQuery = filter
      return getBucketsForQueryFilter(
        filterCacheKey,
        q,
        nodeTypeNames,
        filtersCache,
        nodesPerValueArrs,
        sortFields,
        resolvedFields
      )
    } else {
      
      const q: IDbQueryElemMatch = filter
      return collectBucketForElemMatch(
        filterCacheKey,
        q,
        nodeTypeNames,
        filtersCache,
        nodesPerValueArrs,
        sortFields,
        resolvedFields
      )
    }
  })

  if (every) {
    return nodesPerValueArrs
  }

  
  return undefined
}


function getBucketsForQueryFilter(
  filterCacheKey: FilterCacheKey,
  filter: IDbQueryQuery,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  nodesPerValueArrs: Array<Array<IGatsbyNodePartial>>,
  sortFields: Array<string>,
  resolvedFields: any
): boolean {
  const {
    path: filterPath,
    query: { comparator, value: filterValue },
  } = filter

  if (!filtersCache.has(filterCacheKey)) {
    
    ensureIndexByQuery(
      comparator as FilterOp,
      filterCacheKey,
      filterPath,
      nodeTypeNames,
      filtersCache,
      sortFields,
      resolvedFields
    )
  }

  const nodesPerValue = getNodesFromCacheByValue(
    filterCacheKey,
    filterValue as FilterValueNullable,
    filtersCache,
    false
  )

  if (!nodesPerValue) {
    return false
  }

  
  
  nodesPerValueArrs.push(nodesPerValue)

  return true
}


function collectBucketForElemMatch(
  filterCacheKey: FilterCacheKey,
  filter: IDbQueryElemMatch,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  nodesPerValueArrs: Array<Array<IGatsbyNodePartial>>,
  sortFields: Array<string>,
  resolvedFields: any
): boolean {
  
  let comparator: FilterOp = `$eq` 
  let targetValue: FilterValueNullable = null
  let f: DbQuery = filter
  while (f) {
    if (f.type === `elemMatch`) {
      const q: IDbQueryElemMatch = f
      f = q.nestedQuery
    } else {
      const q: IDbQueryQuery = f
      comparator = q.query.comparator as FilterOp
      targetValue = q.query.value as FilterValueNullable
      break
    }
  }
  if (!filtersCache.has(filterCacheKey)) {
    ensureIndexByElemMatch(
      comparator,
      filterCacheKey,
      filter,
      nodeTypeNames,
      filtersCache,
      sortFields,
      resolvedFields
    )
  }

  const nodesByValue = getNodesFromCacheByValue(
    filterCacheKey,
    targetValue,
    filtersCache,
    true
  )

  if (!nodesByValue) {
    return false
  }

  
  
  nodesPerValueArrs.push(nodesByValue)

  return true
}


export function runFastFiltersAndSort(args: IRunFilterArg): IQueryResult {
  const {
    queryArgs: { filter, sort, limit, skip = 0 } = {},
    resolvedFields = {},
    nodeTypeNames,
    filtersCache,
    stats,
  } = args

  const result = convertAndApplyFastFilters(
    filter,
    nodeTypeNames,
    filtersCache,
    resolvedFields,
    stats,
    sort
  )

  const sortedResult = sortNodes(result, sort, resolvedFields, stats)
  const totalCount = async (): Promise<number> => sortedResult.length

  const entries =
    skip || limit
      ? sortedResult.slice(skip, limit ? skip + (limit ?? 0) : undefined)
      : sortedResult

  const nodeObjects = entries.map(nodeIds => getNode(nodeIds.id)!)
  return { entries: new GatsbyIterable(nodeObjects), totalCount }
}


function convertAndApplyFastFilters(
  filterFields: IInputQuery | undefined,
  nodeTypeNames: Array<string>,
  filtersCache: FiltersCache,
  resolvedFields: Record<string, any>,
  stats: IGraphQLRunnerStats,
  sort: ISortParameters
): Array<IGatsbyNodePartial> {
  const filters = filterFields
    ? prefixResolvedFields(
        createDbQueriesFromObject(prepareQueryArgs(filterFields)),
        resolvedFields
      )
    : []

  if (stats) {
    filters.forEach(filter => {
      const filterStats = filterToStats(filter)
      const comparatorPath = filterStats.comparatorPath.join(`.`)
      stats.comparatorsUsed.set(
        comparatorPath,
        (stats.comparatorsUsed.get(comparatorPath) || 0) + 1
      )
      stats.uniqueFilterPaths.add(filterStats.filterPath.join(`.`))
    })
    if (filters.length > 1) {
      stats.totalNonSingleFilters++
    }
  }

  if (filters.length === 0) {
    const filterCacheKey = createFilterCacheKey(nodeTypeNames, null)
    if (!filtersCache.has(filterCacheKey)) {
      ensureEmptyFilterCache(
        filterCacheKey,
        nodeTypeNames,
        filtersCache,
        sort?.fields || [],
        resolvedFields
      )
    }

    
    const filterCache = filtersCache.get(filterCacheKey) as IFilterCache
    
    const cache = filterCache.meta.orderedByCounter as Array<IGatsbyNodePartial>

    return cache.slice(0)
  }

  const result = applyFastFilters(
    filters,
    nodeTypeNames,
    filtersCache,
    sort?.fields || [],
    resolvedFields
  )

  if (result) {
    if (stats) {
      stats.totalIndexHits++
    }
    return result
  }

  if (stats) {
    
    stats.totalSiftHits++
  }

  return []
}

function filterToStats(
  filter: DbQuery,
  filterPath: Array<string> = [],
  comparatorPath: Array<string> = []
): {
  filterPath: Array<string>
  comparatorPath: Array<string>
} {
  if (filter.type === `elemMatch`) {
    return filterToStats(
      filter.nestedQuery,
      filterPath.concat(filter.path),
      comparatorPath.concat([`elemMatch`])
    )
  } else {
    return {
      filterPath: filterPath.concat(filter.path),
      comparatorPath: comparatorPath.concat(filter.query.comparator),
    }
  }
}


function sortNodes(
  nodes: Array<IGatsbyNodePartial>,
  sort: ISortParameters,
  resolvedFields: any,
  stats: IGraphQLRunnerStats
): Array<IGatsbyNodePartial> {
  if (!sort || sort.fields?.length === 0 || !nodes || nodes.length === 0) {
    return nodes
  }

  
  const sortFields = getSortFieldIdentifierKeys(sort.fields, resolvedFields)
  const sortFns = sortFields.map(
    field =>
      (v): ((any) => any) =>
        field in v
          ? v[field]
          : getGatsbyNodePartial(v, sort.fields, resolvedFields)[field]
  )
  const sortOrder = sort.order.map(order =>
    typeof order === `boolean` ? order : order.toLowerCase()
  ) as Array<boolean | "asc" | "desc">

  if (stats) {
    sortFields.forEach(sortField => {
      stats.uniqueSorts.add(sortField)
    })
  }

  return _.orderBy(nodes, sortFns, sortOrder)
}
