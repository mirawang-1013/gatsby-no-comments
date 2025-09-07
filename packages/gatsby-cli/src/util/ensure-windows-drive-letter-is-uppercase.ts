import { tmpdir } from "os"
import report from "../reporter"


export function ensureWindowsDriveLetterIsUppercase(): void {
  const cwd = process.cwd()
  const normalizedCwd = driveLetterToUpperCase(cwd)

  if (cwd !== normalizedCwd) {
    try {
      
      
      process.chdir(tmpdir())
      process.chdir(normalizedCwd)
    } catch {
      
      process.chdir(cwd)
    }

    if (normalizedCwd !== process.cwd()) {
      report.warn(
        report.stripIndent(`
          Your working directory has a lower case drive letter:
            "${cwd}".
          ---^
          For solid development experience, we recommend switching it to upper case:
            cd "C:\\"
            cd "${normalizedCwd}"
          (Windows requires two directory switches to change the case of the drive letter)
        `)
      )
    }
  }
}

function driveLetterToUpperCase(path: string): string {
  const segments = path.split(`:\\`)
  return segments.length > 1
    ? segments.shift()!.toUpperCase() + `:\\` + segments.join(`:\\`)
    : path
}
