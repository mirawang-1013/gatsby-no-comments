


const fs = require(`fs`)
const crypto = require(`crypto`)
const path = require(`path`)
const promisify = require(`util`).promisify
const jsonFileStore = require(`./json-file-store`)
const wrapCallback = require(`./wrap-callback`)

import reporter from "gatsby-cli/lib/reporter"





const globalGatsbyCacheLock = new Map()

let showLockTimeoutWarning = true 


exports.create = function (args): typeof DiskStore {
  return new DiskStore(args && args.options ? args.options : args)
}

function DiskStore(this: any, options): void {
  options = options || {}

  this.options = {
    path: options.path || `./cache` ,
    ttl:
      options.ttl >= 0
        ? +options.ttl
        : 60 * 60 ,
    maxsize: options.maxsize || Infinity ,
    subdirs: options.subdirs || false,
    zip: options.zip || false,
    lockFile: {
      
      wait: 400,
      pollPeriod: 50,
      stale: 10 * 1000,
      retries: 10,
      retryWait: 600,
    },
  }

  
  if (!fs.existsSync(this.options.path)) {
    fs.mkdirSync(this.options.path)
  }
}


DiskStore.prototype.set = wrapCallback(async function (
  this: any,
  key,
  val,
  options
) {
  key = key + ``
  const filePath = this._getFilePathByKey(key)

  const ttl = options && options.ttl >= 0 ? +options.ttl : this.options.ttl
  const data = {
    expireTime: Date.now() + ttl * 1000,
    key: key,
    val: val,
  }

  if (this.options.subdirs) {
    
    const dir = path.dirname(filePath)
    await promisify(fs.access)(dir, fs.constants.W_OK).catch(function () {
      return promisify(fs.mkdir)(dir).catch(err => {
        if (err.code !== `EEXIST`) throw err
      })
    })
  }

  try {
    await this._lock(filePath)
    await jsonFileStore.write(filePath, data, this.options)
  } catch (err) {
    throw err
  } finally {
    await this._unlock(filePath)
  }
})


DiskStore.prototype.get = wrapCallback(async function (this: any, key) {
  key = key + ``
  const filePath = this._getFilePathByKey(key)

  try {
    const data = await jsonFileStore
      .read(filePath, this.options)
      .catch(async err => {
        if (err.code === `ENOENT`) {
          throw err
        }
        
        try {
          await this._lock(filePath)
          return await jsonFileStore.read(filePath, this.options)
        } catch (err2) {
          throw err2
        } finally {
          await this._unlock(filePath)
        }
      })
    if (data.expireTime <= Date.now()) {
      
      this.del(key).catch(() => 0 )
      return undefined
    }
    if (data.key !== key) {
      
      return undefined
    }
    return data.val
  } catch (err) {
    
    if (err.code === `ENOENT`) {
      return undefined
    } else {
      throw err
    }
  }
})


DiskStore.prototype.del = wrapCallback(async function (this: any, key) {
  const filePath = this._getFilePathByKey(key)
  try {
    if (this.options.subdirs) {
      
      const dir = path.dirname(filePath)
      await promisify(fs.access)(dir, fs.constants.W_OK)
    }

    await this._lock(filePath)
    await jsonFileStore.delete(filePath, this.options)
  } catch (err) {
    
    if (err.code !== `ENOENT`) {
      throw err
    }
  } finally {
    await this._unlock(filePath)
  }
})


DiskStore.prototype.reset = wrapCallback(async function (
  this: any
): Promise<void> {
  const readdir = promisify(fs.readdir)
  const stat = promisify(fs.stat)
  const unlink = promisify(fs.unlink)

  return await deletePath(this.options.path, 2)

  async function deletePath(fileOrDir, maxDeep): Promise<void> {
    if (maxDeep < 0) {
      return
    }
    const stats = await stat(fileOrDir)
    if (stats.isDirectory()) {
      const files = await readdir(fileOrDir)
      for (let i = 0; i < files.length; i++) {
        await deletePath(path.join(fileOrDir, files[i]), maxDeep - 1)
      }
    } else if (
      stats.isFile() &&
      /[/\\]diskstore-[0-9a-fA-F/\\]+(\.json|-\d\.bin)/.test(fileOrDir)
    ) {
      
      await unlink(fileOrDir)
    }
  }
})


DiskStore.prototype._lock = function _lock(filePath): Promise<void> {
  return new Promise((resolve, reject) => innerLock(resolve, reject, filePath))
}

function innerLock(resolve, reject, filePath): void {
  try {
    let lockTime = globalGatsbyCacheLock.get(filePath) ?? 0
    if (lockTime > 0 && Date.now() - lockTime > 10 * 1000) {
      if (showLockTimeoutWarning) {
        showLockTimeoutWarning = false
        reporter.verbose(
          `Warning: lock file older than 10s, ignoring it... There is a possibility this leads to caching problems later. This warning will only be shown once.`
        )
      }
      lockTime = 0
      globalGatsbyCacheLock.delete(filePath)
    }

    if (lockTime > 0) {
      setTimeout(() => {
        innerLock(resolve, reject, filePath)
      }, 50)
    } else {
      
      globalGatsbyCacheLock.set(filePath, Date.now())
      resolve()
    }
  } catch (e) {
    reject(e)
  }
}


DiskStore.prototype._unlock = function _unlock(filePath): void {
  globalGatsbyCacheLock.delete(filePath)
}


DiskStore.prototype._getFilePathByKey = function (key): string {
  const hash = crypto
    .createHash(`md5`)
    .update(key + ``)
    .digest(`hex`)
  if (this.options.subdirs) {
    
    return path.join(
      this.options.path,
      `diskstore-` + hash.slice(0, 3),
      hash.slice(3)
    )
  } else {
    return path.join(this.options.path, `diskstore-` + hash)
  }
}
