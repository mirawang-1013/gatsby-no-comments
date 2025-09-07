import {
  IGatsbyState,
  IRemoveStaleJobV2Action,
  ICreateJobV2FromInternalAction,
} from "../redux/types"

import { isJobStale } from "../utils/jobs/manager"
import { internalActions } from "../redux/actions"

export const removeStaleJobs = (
  jobs: IGatsbyState["jobsV2"]
): Array<IRemoveStaleJobV2Action | ICreateJobV2FromInternalAction> => {
  const actions: Array<
    IRemoveStaleJobV2Action | ICreateJobV2FromInternalAction
  > = []

  
  jobs.complete.forEach((job, contentDigest) => {
    if (isJobStale(job)) {
      actions.push(internalActions.removeStaleJob(contentDigest))
    }
  })

  
  
  jobs.incomplete.forEach(({ job }): void => {
    if (isJobStale(job)) {
      actions.push(internalActions.removeStaleJob(job.contentDigest))
    } else {
      actions.push(internalActions.createJobV2FromInternalJob(job))
    }
  })

  return actions
}
