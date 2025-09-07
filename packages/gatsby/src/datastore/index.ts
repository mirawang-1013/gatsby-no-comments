import { IGatsbyNode } from "../redux/types"
import { getDataStore } from "./datastore"

export { getDataStore } from "./datastore"




export const getNodes = (): Array<IGatsbyNode> => getDataStore().getNodes()


export const getNode = (id: string): IGatsbyNode | undefined =>
  getDataStore().getNode(id)


export const getNodesByType = (type: string): Array<IGatsbyNode> =>
  getDataStore().getNodesByType(type)


export const getTypes = (): Array<string> => getDataStore().getTypes()
