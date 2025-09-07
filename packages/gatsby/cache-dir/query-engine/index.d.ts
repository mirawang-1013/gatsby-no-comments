
type SystemPath = string
type Identifier = string

export interface IGatsbyPage {
  internalComponentName: string
  path: string
  matchPath: undefined | string
  component: SystemPath
  componentChunkName: string
  isCreatedByStatefulCreatePages: boolean
  context: Record<string, unknown>
  updatedAt: number
  
  pluginCreator___NODE: Identifier
  pluginCreatorId: Identifier
  componentPath: SystemPath
  ownerNodeId: Identifier
}


export interface IQueryResult {
  errors?: Array<Error>
  data?: any
}

export class GraphQLEngine {
  constructor({ dbPath }: { dbPath: string })
  runQuery(query: string, context: Record<string, any>): Promise<IQueryResult>
  findPageByPath(pathName: string): IGatsbyPage | undefined
}
