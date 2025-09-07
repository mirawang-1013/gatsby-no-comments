

export function untilNextEventLoopTick() {
  return new Promise(res => {
    setImmediate(() => {
      res(null)
    })
  })
}
