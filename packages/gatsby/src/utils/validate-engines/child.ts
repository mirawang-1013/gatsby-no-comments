import mod from "module"
import * as path from "path"


const originalModuleLoad = mod._load

class EngineValidationError extends Error {
  request: string
  relativeToRoot: string
  parentPath: string

  constructor({
    request,
    relativeToRoot,
    parent,
  }: {
    request: string
    relativeToRoot: string
    parent: mod
  }) {
    super(
      `Generated engines use disallowed import "${request}". Only allowed imports are to Node.js builtin modules or engines internals.`
    )
    this.request = request
    this.relativeToRoot = relativeToRoot
    this.parentPath = parent.filename
  }
}

export async function validate(directory: string): Promise<void> {
  
  
  mod._load = (request: string, parent: mod, isMain: boolean): any => {
    
    if (mod.builtinModules.includes(request)) {
      return originalModuleLoad(request, parent, isMain)
    }

    
    
    
    const allowedPrefixes = [
      path.join(`.cache`, `query-engine`),
      path.join(`.cache`, `page-ssr`),
    ]
    const localRequire = mod.createRequire(parent.filename)
    const absPath = localRequire.resolve(request)
    const relativeToRoot = path.relative(directory, absPath)
    for (const allowedPrefix of allowedPrefixes) {
      if (relativeToRoot.startsWith(allowedPrefix)) {
        return originalModuleLoad(request, parent, isMain)
      }
    }

    
    
    
    
    
    throw new EngineValidationError({ request, relativeToRoot, parent })
  }

  
  
  
  
  process.env.GATSBY_WORKER_MODULE_PATH = ``

  
  const { GraphQLEngine } = require(path.join(
    directory,
    `.cache`,
    `query-engine`
  ))
  require(path.join(directory, `.cache`, `page-ssr`))
  const graphqlEngine = new GraphQLEngine({
    dbPath: path.join(directory, `.cache`, `data`, `datastore`),
  })
  await graphqlEngine.ready()
}
