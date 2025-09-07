import dummyData from "../data/dummy.json"

import nodeLibs from "node-libs-browser"

const initialState = {
  data: null,
  isLoaded: false,
}

const LOAD_DATA = "LOAD_DATA"

export const loadData = isLoaded => ({
  type: LOAD_DATA,
  isLoaded,
})

const dummyDataReducer = (state = initialState, action) => {
  switch (action.type) {
    case LOAD_DATA:
      
      return { ...state, data: dummyData, isLoaded: action.isLoaded }
    default:
      return state
  }
}

export default dummyDataReducer
