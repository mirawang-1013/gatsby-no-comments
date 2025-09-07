import zipkin from "zipkin"
import { HttpLogger } from "zipkin-transport-http"
import ZipkinTracer from "zipkin-javascript-opentracing"
import fetch from "node-fetch"
import { ZipkinBatchRecorder, ZipkinHttpLogger } from "./zipkin-types"

let logger: ZipkinHttpLogger
let recorder: ZipkinBatchRecorder


export const create = (): ZipkinTracer => {
  logger = new HttpLogger({
    
    endpoint: `http://localhost:9411/api/v1/spans`,
  }) as ZipkinHttpLogger

  recorder = new zipkin.BatchRecorder({
    logger,
    
    timeout: 60 * 60 * 60 * 1000000,
  }) as ZipkinBatchRecorder

  const tracer = new ZipkinTracer({
    localServiceName: `gatsby`,
    serviceName: `gatsby`,
    
    
    
    
    
    
    sampler: new zipkin.sampler.CountingSampler(1),
    traceId128Bit: true,
    recorder,
    kind: `client`,
  })

  return tracer
}





const _processQueue = async (): Promise<void> => {
  if (logger.queue.length > 0) {
    const postBody = `[${logger.queue.join(`,`)}]`
    try {
      const response = await fetch(logger.endpoint, {
        method: `POST`,
        body: postBody,
        headers: logger.headers,
        timeout: logger.timeout,
      })

      if (response.status !== 202) {
        const err =
          `Unexpected response while sending Zipkin data, status:` +
          `${response.status}, body: ${postBody}`

        if (logger.errorListenerSet) logger.emit(`error`, new Error(err))
        else console.error(err)
      }
    } catch (error) {
      const err = `Error sending Zipkin data ${error}`
      if (logger.errorListenerSet) logger.emit(`error`, new Error(err))
      else console.error(err)
    }
  }
}


export const stop = async (): Promise<void> => {
  
  recorder.partialSpans.forEach((span, id) => {
    if (recorder._timedOut(span)) {
      recorder._writeSpan(id)
    }
  })

  
  await _processQueue()
}
