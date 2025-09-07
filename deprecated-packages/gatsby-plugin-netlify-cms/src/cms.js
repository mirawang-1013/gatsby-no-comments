import CMS from "netlify-cms-app"




import emitter from "gatsby/cache-dir/emitter"
window.___emitter = emitter
window.___loader = { enqueue: () => {}, hovering: () => {} }



if (!CMS_MANUAL_INIT) {
  CMS.init()
} else {
  console.log(
    `\`CMS_MANUAL_INIT\` flag set, skipping automatic initialization.'`
  )
}


CMS.registerPreviewStyle(`cms.css`)
