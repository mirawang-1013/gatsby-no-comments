import reducerRegistry from "../reducerRegistry"
import { createActionName } from "../utils"
import dummyData from "../data/dummy.json"


import nodeLibs from "node-libs-browser"


const initialState = {
  data: [],
  isLoaded: false,
}


const reducerName = "dummyData"


export const LOAD_DATA = createActionName(reducerName)

export const loadData = isLoaded => ({
  type: LOAD_DATA,
  isLoaded,
})

export default function reducer(state = initialState, action) {
  switch (action.type) {
    case LOAD_DATA:
      
      return { ...state, data: dummyData, isLoaded: action.isLoaded }
    default:
      return state
  }
}

reducerRegistry.register(reducerName, reducer)
