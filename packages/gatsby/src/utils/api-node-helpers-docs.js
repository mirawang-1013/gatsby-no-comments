


const GatsbyReporter = {
  

  

  
  info: true,

  
  warn: true,

  
  error: true,

  
  panic: true,

  
  panicOnBuild: true,

  
  verbose: true,

  

  
  activityTimer: true,
};


const GatsbyCache = {
  
  get: true,

  
  set: true,

  
  del: true,
};


const GatsbyTracing = {
  
  tracer: true,

  
  parentSpan: true,

  

  
  startSpan: true,
};


module.exports.getCache = true;


module.exports.cache = true;


module.exports.createContentDigest = true;


module.exports.actions = true;


module.exports.loadNodeContent = true;


module.exports.store = true;


module.exports.emitter = true;


module.exports.getNodes = true;


module.exports.getNode = true;


module.exports.getNodesByType = true;


module.exports.reporter = true;


module.exports.getNodeAndSavePathDependency = true;


module.exports.createNodeId = true;


module.exports.tracing = true;


module.exports.pathPrefix = true;


module.exports.basePath = true;


module.exports.parentSpan = true;
