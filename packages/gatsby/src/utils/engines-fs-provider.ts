






declare global {
  namespace NodeJS {
    
    interface Global {
      _fsWrapper: typeof import("fs")
      _actualFsWrapper: typeof import("fs")
    }
  }
}


declare const __non_webpack_require__: typeof require

if (global._fsWrapper) {
  global._actualFsWrapper = global._fsWrapper
} else {
  
  global._actualFsWrapper = __non_webpack_require__(`fs`)
}


require(`fs`)


export {}
