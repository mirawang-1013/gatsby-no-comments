import { IDataStore } from "./types"
import { emitter } from "../redux"

let dataStore: IDataStore

export function getDataStore(): IDataStore {
  if (!dataStore) {
    const { setupLmdbStore } = require(`./lmdb/lmdb-datastore`)
    dataStore = setupLmdbStore()
  }
  return dataStore
}




emitter.on(`DELETE_CACHE`, () => {
  getDataStore()
})
