function sendOrPromise(msg) {
  if (!process.send) {
    return false
  }
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  
  
  
  
  
  
  
  
  
  
  
  const sent = process.send(msg, error => {
    if (error) {
      reject(error)
    } else {
      resolve(true)
    }
  })
  return sent === false ? promise : true
}

export function emitRoutes(routes) {
  return sendOrPromise({
    type: `LOG_ACTION`,
    action: {
      type: `CREATE_ROUTE`,
      payload: {
        routes,
      },
    },
  })
}

export function emitTotalRenderedPageCount(totalRenderedPageCount) {
  return sendOrPromise({
    type: `LOG_ACTION`,
    action: {
      type: `CREATE_TOTAL_RENDERED_PAGE_COUNT`,
      payload: {
        totalRenderedPageCount,
      },
    },
  })
}

export function emitRedirects(redirect) {
  return sendOrPromise({
    type: `LOG_ACTION`,
    action: {
      type: `CREATE_REDIRECT_ENTRY`,
      payload: redirect,
    },
  })
}

export function emitRewrites(rewrite) {
  return sendOrPromise({
    type: `LOG_ACTION`,
    action: {
      type: `CREATE_REWRITE_ENTRY`,
      payload: rewrite,
    },
  })
}

export function emitHeaders(header) {
  return sendOrPromise({
    type: `LOG_ACTION`,
    action: {
      type: `CREATE_HEADER_ENTRY`,
      payload: header,
    },
  })
}

export function emitFileNodes(file) {
  return sendOrPromise({
    type: `LOG_ACTION`,
    action: {
      type: `CREATE_FILE_NODE`,
      payload: file,
    },
  })
}
