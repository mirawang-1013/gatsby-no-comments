export function getTermProgram(): string | undefined {
  const { TERM_PROGRAM, WT_SESSION } = process.env
  if (TERM_PROGRAM) {
    return TERM_PROGRAM
  } else if (WT_SESSION) {
    
    return `WindowsTerminal`
  }
  return undefined
}
