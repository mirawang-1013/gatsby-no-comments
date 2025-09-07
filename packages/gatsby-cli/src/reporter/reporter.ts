import { stripIndent } from "common-tags"
import chalk from "chalk"
import { globalTracer, Span, SpanContext } from "opentracing"

import * as reduxReporterActions from "./redux/actions"
import { LogLevels, ActivityStatuses } from "./constants"
import { getErrorFormatter } from "./errors"
import constructError from "../structured-errors/construct-error"
import {
  IErrorMapEntryPublicApi,
  ErrorId,
} from "../structured-errors/error-map"
import { prematureEnd } from "./catch-exit-signals"
import { IConstructError, IStructuredError } from "../structured-errors/types"
import { createTimerReporter, ITimerReporter } from "./reporter-timer"
import { createPhantomReporter, IPhantomReporter } from "./reporter-phantom"
import { createProgressReporter, IProgressReporter } from "./reporter-progress"
import {
  ErrorMeta,
  CreateLogAction,
  ILogIntent,
  IRenderPageArgs,
} from "./types"
import {
  registerAdditionalDiagnosticOutputHandler,
  AdditionalDiagnosticsOutputHandler,
} from "./redux/diagnostics"
import { isTruthy } from "gatsby-core-utils/is-truthy"

const errorFormatter = getErrorFormatter()
const tracer = globalTracer()

let reporterActions = reduxReporterActions

export interface IActivityArgs {
  id?: string
  parentSpan?: Span | SpanContext
  tags?: { [key: string]: any }
}


let isVerbose = isTruthy(process.env.GATSBY_REPORTER_ISVERBOSE)

function isLogIntentMessage(msg: any): msg is ILogIntent {
  return msg && msg.type === `LOG_INTENT`
}


class Reporter {
  
  stripIndent = stripIndent
  format = chalk

  errorMap: Record<ErrorId, IErrorMapEntryPublicApi> = {}

  

  setErrorMap = (entry: Record<string, IErrorMapEntryPublicApi>): void => {
    this.errorMap = {
      ...this.errorMap,
      ...entry,
    }
  }

  
  setVerbose = (_isVerbose: boolean = true): void => {
    isVerbose = _isVerbose
    process.env.GATSBY_REPORTER_ISVERBOSE = isVerbose ? `1` : `0`
  }

  
  setNoColor = (isNoColor: boolean = false): void => {
    if (isNoColor) {
      errorFormatter.withoutColors()
    }

    
    
    
    if (isNoColor) {
      process.env.FORCE_COLOR = `0`
      
      
      chalk.level = 0
    }
  }

  
  panic = (
    errorMeta: ErrorMeta,
    error?: Error | Array<Error>,
    pluginName?: string
  ): never => {
    this.error(errorMeta, error, pluginName)
    prematureEnd()
    return process.exit(1)
  }

  panicOnBuild = (
    errorMeta: ErrorMeta,
    error?: Error | Array<Error>,
    pluginName?: string
  ): IStructuredError | Array<IStructuredError> => {
    const reporterError = this.error(errorMeta, error, pluginName)
    if (process.env.gatsby_executing_command === `build`) {
      prematureEnd()
      process.exit(1)
    }
    return reporterError
  }

  error = (
    errorMeta: ErrorMeta | Array<ErrorMeta>,
    error?: Error | Array<Error>,
    pluginName?: string
  ): IStructuredError | Array<IStructuredError> => {
    let details: IConstructError["details"] = {
      context: {},
    }

    
    
    
    
    if (error) {
      if (Array.isArray(error)) {
        return error.map(errorItem =>
          this.error(errorMeta, errorItem)
        ) as Array<IStructuredError>
      }
      details.error = error
      details.context = {
        sourceMessage: errorMeta + ` ` + error.message,
      }
      
      
    } else if (errorMeta instanceof Error) {
      details.error = errorMeta
      details.context = {
        sourceMessage: errorMeta.message,
      }
      
      
    } else if (Array.isArray(errorMeta)) {
      
      return errorMeta.map(errorItem =>
        this.error(errorItem)
      ) as Array<IStructuredError>
      
      
    } else if (typeof errorMeta === `object`) {
      details = { ...errorMeta }
      
      
    } else if (typeof errorMeta === `string`) {
      details.context = {
        sourceMessage: errorMeta,
      }
    }

    if (pluginName) {
      details.pluginName = pluginName
      const id = details?.id

      if (id) {
        const isPrefixed = id.includes(`${pluginName}_`)
        if (!isPrefixed) {
          details.id = `${pluginName}_${id}`
        }
      }
    }

    const structuredError = constructError({ details }, this.errorMap)

    if (structuredError) {
      reporterActions.createLog(structuredError)
    }

    
    
    if (structuredError.error) {
      this.log(errorFormatter.render(structuredError.error))
    }
    return structuredError
  }

  
  uptime = (prefix: string): void => {
    this.verbose(`${prefix}: ${(process.uptime() * 1000).toFixed(3)}ms`)
  }

  verbose = (text: string): void => {
    if (isVerbose) {
      reporterActions.createLog({
        level: LogLevels.Debug,
        text,
      })
    }
  }

  success = (text?: string): CreateLogAction =>
    reporterActions.createLog({ level: LogLevels.Success, text })
  info = (text?: string): CreateLogAction =>
    reporterActions.createLog({ level: LogLevels.Info, text })
  warn = (text?: string): CreateLogAction =>
    reporterActions.createLog({ level: LogLevels.Warning, text })
  log = (text?: string): CreateLogAction =>
    reporterActions.createLog({ level: LogLevels.Log, text })

  pendingActivity = reporterActions.createPendingActivity

  completeActivity = (
    id: string,
    status: ActivityStatuses = ActivityStatuses.Success
  ): void => {
    reporterActions.endActivity({ id, status })
  }

  
  activityTimer = (
    text: string,
    activityArgs: IActivityArgs = {},
    pluginName?: string
  ): ITimerReporter => {
    let { parentSpan, id, tags } = activityArgs
    const spanArgs = parentSpan ? { childOf: parentSpan, tags } : { tags }
    if (!id) {
      id = text
    }

    const span = tracer.startSpan(text, spanArgs)

    return createTimerReporter({
      text,
      id,
      span,
      reporter: this,
      reporterActions,
      pluginName,
    })
  }

  
  phantomActivity = (
    text: string,
    activityArgs: IActivityArgs = {}
  ): IPhantomReporter => {
    let { parentSpan, id, tags } = activityArgs
    const spanArgs = parentSpan ? { childOf: parentSpan, tags } : { tags }
    if (!id) {
      id = text
    }

    const span = tracer.startSpan(text, spanArgs)

    return createPhantomReporter({ id, text, span, reporterActions })
  }

  
  createProgress = (
    text: string,
    total = 0,
    start = 0,
    activityArgs: IActivityArgs = {},
    pluginName?: string
  ): IProgressReporter => {
    let { parentSpan, id, tags } = activityArgs
    const spanArgs = parentSpan ? { childOf: parentSpan, tags } : { tags }
    if (!id) {
      id = text
    }
    const span = tracer.startSpan(text, spanArgs)

    return createProgressReporter({
      id,
      text,
      total,
      start,
      span,
      reporter: this,
      reporterActions,
      pluginName,
    })
  }

  
  
  _setStage = (): void => {}

  
  
  _initReporterMessagingInWorker(sendMessage: (msg: ILogIntent) => void): void {
    const intentifiedActionCreators = {}
    for (const actionCreatorName of Object.keys(reduxReporterActions) as Array<
      keyof typeof reduxReporterActions
    >) {
      
      
      intentifiedActionCreators[actionCreatorName] = (...args): void => {
        sendMessage({
          type: `LOG_INTENT`,
          payload: {
            name: actionCreatorName,
            args,
          } as any,
        })
      }
    }
    reporterActions = intentifiedActionCreators as typeof reduxReporterActions
  }

  
  
  _initReporterMessagingInMain(
    onMessage: (listener: (msg: ILogIntent | unknown) => void) => void
  ): void {
    onMessage(msg => {
      if (isLogIntentMessage(msg)) {
        reduxReporterActions[msg.payload.name].call(
          reduxReporterActions,
          
          
          ...msg.payload.args
        )
      }
    })
  }

  _renderPageTree(args: IRenderPageArgs): void {
    reporterActions.renderPageTree(args)
  }

  _registerAdditionalDiagnosticOutputHandler(
    handler: AdditionalDiagnosticsOutputHandler
  ): void {
    registerAdditionalDiagnosticOutputHandler(handler)
  }
}
export type { Reporter }
export const reporter = new Reporter()
