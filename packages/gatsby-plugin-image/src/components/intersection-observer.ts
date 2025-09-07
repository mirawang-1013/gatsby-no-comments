let intersectionObserver: IntersectionObserver

export type Unobserver = () => void

const ioEntryMap = new WeakMap<HTMLElement, () => void>()

const connection =
  (navigator as any).connection ||
  (navigator as any).mozConnection ||
  (navigator as any).webkitConnection




const FAST_CONNECTION_THRESHOLD = `1250px`
const SLOW_CONNECTION_THRESHOLD = `2500px`

export function createIntersectionObserver(
  callback: () => void
): (element: HTMLElement) => Unobserver {
  const connectionType = connection?.effectiveType

  
  if (!(`IntersectionObserver` in window)) {
    return function observe(): Unobserver {
      callback()
      return function unobserve(): void {}
    }
  }

  if (!intersectionObserver) {
    intersectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            
            ioEntryMap.get(entry.target as HTMLElement)?.()
            
            ioEntryMap.delete(entry.target as HTMLElement)
          }
        })
      },
      {
        rootMargin:
          connectionType === `4g` && !connection?.saveData
            ? FAST_CONNECTION_THRESHOLD
            : SLOW_CONNECTION_THRESHOLD,
      }
    )
  }

  return function observe(element: HTMLElement): Unobserver {
    
    ioEntryMap.set(element, callback)
    intersectionObserver.observe(element)

    return function unobserve(): void {
      if (intersectionObserver && element) {
        ioEntryMap.delete(element)
        intersectionObserver.unobserve(element)
      }
    }
  }
}
