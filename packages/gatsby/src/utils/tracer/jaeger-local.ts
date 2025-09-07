import { initTracer, JaegerTracer, TracingConfig } from "jaeger-client"

let tracer: JaegerTracer

function create(): JaegerTracer {
  
  
  const config: TracingConfig = {
    serviceName: `gatsby`,
    reporter: {
      
      
      collectorEndpoint: `http://localhost:14268/api/traces`,
    },
    sampler: {
      type: `const`,
      param: 1,
    },
  }
  const options = {}
  tracer = initTracer(config, options)
  return tracer
}

function stop(): Promise<void> {
  return new Promise(resolve => {
    tracer.close(resolve)
  })
}

export { create, stop }
