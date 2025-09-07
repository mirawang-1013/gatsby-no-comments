import { onLogAction } from "../../redux/index"
import { ISetStatus, ActionsUnion } from "../../redux/types"
import { Actions, LogLevels } from "../../constants"
import stripAnsi from "strip-ansi"
import { cloneDeep } from "lodash"

const isStringPayload = (action: ActionsUnion): action is ISetStatus =>
  typeof action.payload === `string`


const sanitizeAction = (action: ActionsUnion): ActionsUnion => {
  const copiedAction = cloneDeep(action)

  if (isStringPayload(copiedAction)) {
    return copiedAction
  }

  if (`text` in copiedAction.payload && copiedAction.payload.text) {
    copiedAction.payload.text = stripAnsi(copiedAction.payload.text)
  }
  if (`statusText` in copiedAction.payload && copiedAction.payload.statusText) {
    copiedAction.payload.statusText = stripAnsi(copiedAction.payload.statusText)
  }

  return copiedAction
}

export const initializeIPCLogger = (): void => {
  onLogAction((action: ActionsUnion) => {
    if (!process.send) return

    const sanitizedAction = sanitizeAction(action)

    
    if (sanitizedAction.type === Actions.Log) {
      
      if (
        [LogLevels.Debug].includes(sanitizedAction.payload.level as LogLevels)
      ) {
        return
      }
      
      if (
        [LogLevels.Success, LogLevels.Log].includes(
          sanitizedAction.payload.level as LogLevels
        )
      ) {
        sanitizedAction.payload.level = LogLevels.Info
      }
    }

    process.send({
      type: Actions.LogAction,
      action: sanitizedAction,
    })
  })
}
