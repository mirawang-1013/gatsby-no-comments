import { assertStore } from "./assert-store"
import { Store } from "redux"
import { IMutationAction } from "../services"
import { actions } from "../redux/actions"
import reporter from "gatsby-cli/lib/reporter"

export const callRealApi = (event: IMutationAction, store?: Store): void => {
  assertStore(store)
  const { type, payload, resolve } = event
  if (type in actions) {
    
    
    const action = actions[type](...payload)
    const result = store.dispatch(action)
    
    if (resolve) {
      resolve(result)
    }
  } else {
    reporter.log(`Could not dispatch unknown action "${type}`)
  }
}
