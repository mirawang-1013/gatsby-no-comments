import { calcDirtyQueryIds, groupQueryIds } from "../query"
import { IGroupedQueryIds } from "./"
import { IQueryRunningContext } from "../state-machines/query-running/types"
import { assertStore } from "../utils/assert-store"

export async function calculateDirtyQueries({
  store,
  websocketManager,
  currentlyHandledPendingQueryRuns,
}: Partial<IQueryRunningContext>): Promise<{
  queryIds: IGroupedQueryIds
}> {
  assertStore(store)
  const state = store.getState()
  const queryIds: Array<string> = calcDirtyQueryIds(state)

  let queriesToRun = queryIds

  if (
    process.env.gatsby_executing_command === `develop` &&
    process.env.GATSBY_QUERY_ON_DEMAND
  ) {
    
    
    const pagePathFilter = new Set([`/404.html`, `/dev-404-page/`])

    
    
    if (websocketManager?.activePaths) {
      for (const activePath of websocketManager.activePaths) {
        pagePathFilter.add(activePath)
      }
    }

    
    
    if (currentlyHandledPendingQueryRuns) {
      for (const pendingQuery of currentlyHandledPendingQueryRuns) {
        pagePathFilter.add(pendingQuery)
      }
    }

    
    queriesToRun = queryIds.filter(
      queryId =>
        queryId.startsWith(`sq--`) ||
        queryId.startsWith(`slice--`) ||
        pagePathFilter.has(queryId)
    )
  }

  return {
    queryIds: groupQueryIds(queriesToRun),
  }
}
