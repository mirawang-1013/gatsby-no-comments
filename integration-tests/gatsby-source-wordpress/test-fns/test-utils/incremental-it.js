const isWarmCache = process.env.WARM_CACHE

exports.incrementalIt = (name, test) => {
  
  ;(!isWarmCache ? it : it.skip)(name, test)
  
  ;(isWarmCache ? it : it.skip)(`${name} INCREMENTED`, test)
}
