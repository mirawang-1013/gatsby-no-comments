import { createErrorFromString } from "gatsby-cli/lib/reporter/errors"
import * as sysPath from "path"
import * as fs from "fs-extra"
import { slash } from "gatsby-core-utils/path"

const getPosition = function (stackObject: Array<string>): {
  filename: string
  line: number
  column: number
} {
  let filename = ``
  let line = 0
  let column = 0
  
  
  
  try {
    for (const stackLine of stackObject) {
      {
        
        
        const splitLine = stackLine.match(/(?:\()(.+):([0-9]+):([0-9]+)(?:\))$/)
        if (splitLine) {
          filename = splitLine[1]
          line = Number(splitLine[2])
          column = Number(splitLine[3])
          break
        }
      }

      {
        
        
        const splitLine = stackLine.match(/at (.+):([0-9]+):([0-9]+)$/)
        if (splitLine) {
          filename = splitLine[1]
          line = Number(splitLine[2])
          column = Number(splitLine[3])
          break
        }
      }

      {
        
        
        const splitLine = stackLine.match(/(.+):([0-9]+):([0-9]+)/)
        if (splitLine) {
          filename = splitLine[1]
          line = Number(splitLine[2])
          column = Number(splitLine[3])
          break
        }
      }
    }
  } catch (err) {
    filename = ``
    line = 0
    column = 0
  }
  return {
    filename,
    line,
    column,
  }
}

export interface IParsedError {
  filename: string
  sourceContent: string
  message: string
  stack: string
  line: number
  column: number
}

export interface IErrorRenderMeta {
  codeFrame: string
  source: string
  line: number
  column: number
  sourceMessage?: string
  stack?: string
}


export const parseError = function ({
  err,
  directory,
  componentPath,
  htmlComponentRendererPath,
}: {
  err: Error
  directory: string
  componentPath: string
  htmlComponentRendererPath: string
}): IParsedError {
  
  err = createErrorFromString(err, `${htmlComponentRendererPath}.map`)

  const stack = err.stack ? err.stack : ``
  const stackObject = stack.split(`\n`)
  const position = getPosition(stackObject)

  let relativeFileName = position.filename
  while (relativeFileName.startsWith(`/`)) {
    relativeFileName = relativeFileName.substring(1)
  }

  let filename = sysPath.join(directory, relativeFileName)

  
  
  
  if (!fs.existsSync(filename)) {
    try {
      const projectName = fs.readJsonSync(
        sysPath.join(directory, `package.json`),
        `utf8`
      ).name

      if (relativeFileName.startsWith(projectName + sysPath.sep)) {
        relativeFileName = relativeFileName.substring(
          (projectName + sysPath.sep).length
        )
      }

      filename = sysPath.join(directory, relativeFileName)
    } catch (e) {
      
    }
  }

  let sourceContent
  try {
    sourceContent = fs.readFileSync(filename, `utf-8`)
  } catch (e) {
    sourceContent = null
  }

  
  
  
  
  const trueFileName = filename.includes(`render-page`)
    ? componentPath
    : filename

  return {
    filename: slash(sysPath.relative(directory, trueFileName)),
    sourceContent,
    message: err.message,
    stack: stack,
    line: position.line,
    column: position.column,
  }
}
