import * as fs from "fs"


export function doesIconExist(srcIcon) {
  try {
    return fs.statSync(srcIcon).isFile()
  } catch (e) {
    if (e.code !== `ENOENT`) {
      throw e
    }

    return false
  }
}
