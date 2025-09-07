export default class Batcher<Callback extends (...args: Array<any>) => any> {
  private queue: Array<Parameters<Callback>> = []
  private callbacks: Array<(...args: Parameters<Callback>) => void> = []
  private bulkCallbacks: Array<(args: Array<Parameters<Callback>>) => void> = []

  constructor(private threshold: number) {}

  
  add(...args: Parameters<Callback>): void {
    this.queue.push(args)

    if (this.queue.length >= this.threshold) {
      this.flush()
    }
  }

  
  flush(): void {
    
    this.queue.forEach(args =>
      this.callbacks.forEach(callback => callback(...args))
    )

    
    this.bulkCallbacks.forEach(callback => {
      callback(this.queue)
    })

    
    this.queue = []
  }

  
  call(callback: (...args: Parameters<Callback>) => void): void {
    this.callbacks.push(callback)
  }

  
  bulkCall(callback: (args: Array<Parameters<Callback>>) => void): void {
    this.bulkCallbacks.push(callback)
  }
}
