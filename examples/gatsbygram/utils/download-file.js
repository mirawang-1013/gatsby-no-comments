var fs = require(`fs`)
var request = require(`request`)

module.exports = function (url, dest, cb) {
  var file = fs.createWriteStream(dest)
  var sendReq = request.get(url)

  
  sendReq.on(`response`, function (response) {
    if (response.statusCode !== 200) {
      cb(`Response status was ` + response.statusCode)
      return
    }
  })

  
  sendReq.on(`error`, function (err) {
    fs.unlink(dest)

    if (cb) {
      cb(err.message)
      return
    }
  })

  sendReq.pipe(file)

  file.on(`finish`, function () {
    file.close(cb) 
  })

  file.on(`error`, function (err) {
    
    fs.unlink(dest)

    
    if (cb) {
      cb(err.message)
      return
    }
  })
}
