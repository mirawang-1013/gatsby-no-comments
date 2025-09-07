import path from "path"
import os from "os"


export function urlResolve(...segments: Array<string>): string {
  const joinedPath = path.join(...segments)
  if (os.platform() === `win32`) {
    return joinedPath.replace(/\\/g, `/`)
  }

  return joinedPath
}
