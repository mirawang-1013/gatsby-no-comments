import path from "path"
import {
  appendFileSync,
  readFileSync,
  renameSync,
  readdirSync,
  existsSync,
  unlinkSync,
} from "fs"

export class Store {
  bufferFilePath: string
  baseDir: string
  eventsJsonFileName = `events.json`

  constructor(baseDir: string) {
    this.bufferFilePath = path.join(baseDir, this.eventsJsonFileName)
    this.baseDir = baseDir
  }

  appendToBuffer(event: unknown): void {
    try {
      appendFileSync(this.bufferFilePath, event, `utf8`)
    } catch (e) {
      
    }
  }

  async flushFile(
    filePath: string,
    flushOperation: (contents: string) => Promise<boolean>
  ): Promise<boolean> {
    const now = `${Date.now()}-${process.pid}`
    let success = false
    let contents = ``
    try {
      if (!existsSync(filePath)) {
        return true
      }
      
      const newPath = `${this.bufferFilePath}-${now}`
      renameSync(filePath, newPath)
      contents = readFileSync(newPath, `utf8`)
      unlinkSync(newPath)

      
      
      success = await flushOperation(contents)
    } catch (e) {
      
    } finally {
      
      if (!success) {
        this.appendToBuffer(contents)
      }
    }
    return true
  }

  async startFlushEvents(
    flushOperation: (contents: string) => Promise<boolean>
  ): Promise<boolean> {
    try {
      await this.flushFile(this.bufferFilePath, flushOperation)
      const files = readdirSync(this.baseDir)
      const filtered = files.filter(p => p.startsWith(`events.json`))
      for (const file of filtered) {
        await this.flushFile(path.join(this.baseDir, file), flushOperation)
      }
      return true
    } catch (e) {
      
    }
    return false
  }
}
