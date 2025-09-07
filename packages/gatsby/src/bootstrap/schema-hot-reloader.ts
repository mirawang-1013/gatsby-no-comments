import { debounce, cloneDeep } from "lodash"
import { emitter, store } from "../redux"
import { rebuild } from "../schema"
import { haveEqualFields } from "../schema/infer/inference-metadata"
import { updateStateAndRunQueries } from "../query/query-watcher"
import report from "gatsby-cli/lib/reporter"
import { IGatsbyState } from "../redux/types"

type TypeMap = IGatsbyState["inferenceMetadata"]["typeMap"]
type InferenceMetadata = IGatsbyState["inferenceMetadata"]

const inferredTypesChanged = (
  typeMap: TypeMap,
  prevTypeMap: TypeMap
): boolean =>
  Object.keys(typeMap).some(
    type =>
      typeMap[type].dirty && !haveEqualFields(typeMap[type], prevTypeMap[type])
  )

let lastMetadata: InferenceMetadata



const maybeRebuildSchema = debounce(async (): Promise<void> => {
  const { inferenceMetadata } = store.getState()

  if (!inferredTypesChanged(inferenceMetadata.typeMap, lastMetadata.typeMap)) {
    return
  }

  const activity = report.activityTimer(`rebuild schema`)
  activity.start()
  await rebuild({ parentSpan: activity })
  await updateStateAndRunQueries(false, { parentSpan: activity.span })
  activity.end()
}, 1000)

function snapshotInferenceMetadata(): void {
  const { inferenceMetadata } = store.getState()
  lastMetadata = cloneDeep(inferenceMetadata)
}

export function bootstrapSchemaHotReloader(): void {
  
  
  
  snapshotInferenceMetadata()
  emitter.on(`SET_SCHEMA`, snapshotInferenceMetadata)

  startSchemaHotReloader()
}

export function startSchemaHotReloader(): void {
  
  
  emitter.on(`API_RUNNING_QUEUE_EMPTY`, maybeRebuildSchema)
}

export function stopSchemaHotReloader(): void {
  emitter.off(`API_RUNNING_QUEUE_EMPTY`, maybeRebuildSchema)
  maybeRebuildSchema.cancel()
}
