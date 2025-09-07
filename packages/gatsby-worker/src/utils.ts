export const isPromise = (obj: any): obj is PromiseLike<unknown> =>
  !!obj &&
  (typeof obj === `object` || typeof obj === `function`) &&
  typeof obj.then === `function`

export const isRunning = (pid: number): boolean => {
  try {
    
    
    process.kill(pid, 0)
    return true
  } catch (e) {
    return false
  }
}
