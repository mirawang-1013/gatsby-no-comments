exports.shouldUpdateScroll = args => {
  const windowWidth = window.innerWidth
  
  
  return windowWidth < 750
}

exports.onInitialClientRender = () => {
  window.___GATSBYGRAM_INITIAL_RENDER_COMPLETE = true
}
