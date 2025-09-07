
import signalExit from "signal-exit"
import { getStore } from "./redux"
import { createPendingActivity } from "./redux/actions"
import { ActivityStatuses } from "./constants"
import { reporter } from "./reporter"

const interruptActivities = (): void => {
  const { activities } = getStore().getState().logs
  Object.keys(activities).forEach(activityId => {
    const activity = activities[activityId]
    if (
      activity.status === ActivityStatuses.InProgress ||
      activity.status === ActivityStatuses.NotStarted
    ) {
      reporter.completeActivity(activityId, ActivityStatuses.Interrupted)
    }
  })
}

export const prematureEnd = (): void => {
  
  
  
  createPendingActivity({
    id: `panic`,
    status: ActivityStatuses.Failed,
  })

  interruptActivities()
}

export const catchExitSignals = (): void => {
  signalExit((code, signal) => {
    if (code !== 0 && signal !== `SIGINT` && signal !== `SIGTERM`)
      prematureEnd()
    else interruptActivities()
  })
}
