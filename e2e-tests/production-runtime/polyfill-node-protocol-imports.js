








try {
  require(`node:path`)
} catch (e) {
  const mod = require("module")
  const originalModuleLoad = mod._load
  mod._load = (request, parent, isMain) => {
    if (request.startsWith(`node:`)) {
      request = request.replace(`node:`, ``)
    }
    return originalModuleLoad(request, parent, isMain)
  }
}
