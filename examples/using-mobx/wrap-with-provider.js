import React from "react"
import { enableStaticRendering, MobXProviderContext } from "mobx-react"
import CounterStore from "./src/models/CounterModel"


enableStaticRendering(true)

const App =({ element }) => (
  <MobXProviderContext.Provider value={CounterStore}>{element}</MobXProviderContext.Provider>
)

export default App;
