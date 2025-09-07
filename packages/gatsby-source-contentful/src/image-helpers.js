
import { URLSearchParams } from "url"



export const CONTENTFUL_IMAGE_MAX_SIZE = 4000


export const validImageFormats = new Set([`jpg`, `png`, `webp`, `gif`, `avif`])


export const mimeTypeExtensions = new Map([
  [`image/jpeg`, `.jpg`],
  [`image/jpg`, `.jpg`],
  [`image/gif`, `.gif`],
  [`image/png`, `.png`],
  [`image/webp`, `.webp`],
  [`image/avif`, `.avif`],
])


export function isImage(image) {
  return mimeTypeExtensions.has(image?.file?.contentType)
}


export function createUrl(imgUrl, options = {}) {
  
  const cornerRadius =
    options.cornerRadius === -1 ? `max` : options.cornerRadius

  if (options.toFormat === `auto`) {
    delete options.toFormat
  }

  
  const urlArgs = {
    w: options.width || undefined,
    h: options.height || undefined,
    fl:
      options.toFormat === `jpg` && options.jpegProgressive
        ? `progressive`
        : undefined,
    q: options.quality || undefined,
    fm: options.toFormat || undefined,
    fit: options.resizingBehavior || undefined,
    f: options.cropFocus || undefined,
    bg: options.background || undefined,
    r: cornerRadius || undefined,
  }

  const isBrowser = typeof window !== `undefined`

  const searchParams = isBrowser
    ? new window.URLSearchParams()
    : new URLSearchParams()

  for (const paramKey in urlArgs) {
    if (typeof urlArgs[paramKey] !== `undefined`) {
      searchParams.append(paramKey, urlArgs[paramKey] ?? ``)
    }
  }

  return `https:${imgUrl}?${searchParams.toString()}`
}
