import React, { FunctionComponent } from "react"
import path from "path"
import { Box, Text } from "ink"
import { IStructuredError } from "../../../../structured-errors/types"

interface IFileProps {
  filePath: string
  location: IStructuredError["location"]
}

const File: FunctionComponent<IFileProps> = ({ filePath, location }) => {
  const lineNumber = location?.start.line

  let locString = ``
  if (typeof lineNumber !== `undefined`) {
    locString += `:${lineNumber}`
    const columnNumber = location?.start.column
    if (typeof columnNumber !== `undefined`) {
      locString += `:${columnNumber}`
    }
  }

  return (
    <Text color="blue">
      {path.relative(process.cwd(), filePath)}
      {locString}
    </Text>
  )
}

interface IDocsLinkProps {
  docsUrl: string | undefined
}

const DocsLink: FunctionComponent<IDocsLinkProps> = ({ docsUrl }) => {
  
  
  if (docsUrl === `https://gatsby.dev/issue-how-to`) return null
  return (
    <Box marginTop={1}>
      <Text>See our docs page for more info on this error: {docsUrl}</Text>
    </Box>
  )
}

export interface IErrorProps {
  details: IStructuredError
}

export const Error: FunctionComponent<IErrorProps> = React.memo(
  ({ details }) => (
    

    <Box marginY={1} flexDirection="column">
      <Box flexDirection="column">
        <Box flexDirection="column">
          <Box>
            <Box marginRight={1}>
              <Text color="black" backgroundColor="red">
                {` ${details.level} `}
                {details.code ? `#${details.code} ` : ``}
              </Text>
              <Text color="red">{details.type ? ` ` + details.type : ``}</Text>
            </Box>
          </Box>
          <Box marginTop={1}>
            <Text>{details.text}</Text>
          </Box>
          {details.filePath && (
            <Box marginTop={1}>
              <Text>File:{` `}</Text>
              <File filePath={details.filePath} location={details.location} />
            </Box>
          )}
        </Box>
        <DocsLink docsUrl={details.docsUrl} />
      </Box>
      {}
    </Box>
  )
)
