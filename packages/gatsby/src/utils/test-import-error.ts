export const testImportError = (moduleName: string, err: any): boolean => {
  
  
  if (
    err.code === `QUALIFIED_PATH_RESOLUTION_FAILED` ||
    err.pnpCode === `QUALIFIED_PATH_RESOLUTION_FAILED`
  ) {
    return true
  }
  const regex = new RegExp(
    
    `Error:\\s(\\S+\\s)?[Cc]annot find module\\s.${moduleName.replace(
      /[-/\\^$*+?.()|[\]{}]/g,
      `\\$&`
    )}`
  )

  const [firstLine] = err.toString().split(`\n`)
  return regex.test(firstLine.replace(/\\\\/g, `\\`))
}
