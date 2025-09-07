import { slash } from "gatsby-core-utils"
import path from "path"
import { Tracer, initGlobalTracer } from "opentracing"

interface ITracerProvider {
  create(): Tracer
  stop(): Promise<void>
}

let tracerProvider: ITracerProvider | undefined


export const initTracer = async (tracerFile: string): Promise<Tracer> => {
  let tracer: Tracer
  if (tracerFile) {
    process.env.GATSBY_OPEN_TRACING_CONFIG_FILE = tracerFile
    const resolvedPath = slash(path.resolve(tracerFile))
    tracerProvider = require(resolvedPath)
    tracer = await tracerProvider!.create()
  } else {
    tracer = new Tracer() 
  }

  initGlobalTracer(tracer)

  return tracer
}

export const stopTracer = async (): Promise<void> => {
  if (tracerProvider?.stop) {
    await tracerProvider.stop()
  }
}
