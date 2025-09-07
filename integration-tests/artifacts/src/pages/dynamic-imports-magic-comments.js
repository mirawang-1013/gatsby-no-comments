import * as React from "react"

import(
   `../components/magic-comments/prefetch`
).then(moduleForPrefetch => {
  console.log({ forPrefetch: moduleForPrefetch.forPrefetch() })
})

import(
   `../components/magic-comments/preload`
).then(moduleForPreload => {
  console.log({ forPreload: moduleForPreload.forPreload() })
})

export default function DynamicImportsWithWebpackMagicComments() {
  return <div>Sample for dynamic imports with webpack's magic comments</div>
}
