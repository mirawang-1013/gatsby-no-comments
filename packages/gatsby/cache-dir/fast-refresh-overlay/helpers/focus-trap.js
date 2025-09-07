






import _platform from 'platform'
import cssEscape from 'css.escape'



function nodeArray(input) {
  if (!input) {
    return []
  }

  if (Array.isArray(input)) {
    return input
  }

  
  if (input.nodeType !== undefined) {
    return [input]
  }

  if (typeof input === 'string') {
    input = document.querySelectorAll(input)
  }

  if (input.length !== undefined) {
    return [].slice.call(input, 0)
  }

  throw new TypeError('unexpected input ' + String(input))
}

function contextToElement(_ref) {
  var context = _ref.context,
    _ref$label = _ref.label,
    label = _ref$label === undefined ? 'context-to-element' : _ref$label,
    resolveDocument = _ref.resolveDocument,
    defaultToDocument = _ref.defaultToDocument

  var element = nodeArray(context)[0]

  if (resolveDocument && element && element.nodeType === Node.DOCUMENT_NODE) {
    element = element.documentElement
  }

  if (!element && defaultToDocument) {
    return document.documentElement
  }

  if (!element) {
    throw new TypeError(label + ' requires valid options.context')
  }

  if (
    element.nodeType !== Node.ELEMENT_NODE &&
    element.nodeType !== Node.DOCUMENT_FRAGMENT_NODE
  ) {
    throw new TypeError(label + ' requires options.context to be an Element')
  }

  return element
}

function getShadowHost() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context

  var element = contextToElement({
    label: 'get/shadow-host',
    context: context,
  })

  
  var container = null

  while (element) {
    container = element
    element = element.parentNode
  }

  
  
  if (
    container.nodeType === container.DOCUMENT_FRAGMENT_NODE &&
    container.host
  ) {
    
    return container.host
  }

  return null
}

function getDocument(node) {
  if (!node) {
    return document
  }

  if (node.nodeType === Node.DOCUMENT_NODE) {
    return node
  }

  return node.ownerDocument || document
}

function isActiveElement(context) {
  var element = contextToElement({
    label: 'is/active-element',
    resolveDocument: true,
    context: context,
  })

  var _document = getDocument(element)
  if (_document.activeElement === element) {
    return true
  }

  var shadowHost = getShadowHost({ context: element })
  if (shadowHost && shadowHost.shadowRoot.activeElement === element) {
    return true
  }

  return false
}



function getParents() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context

  var list = []
  var element = contextToElement({
    label: 'get/parents',
    context: context,
  })

  while (element) {
    list.push(element)
    
    element = element.parentNode
    if (element && element.nodeType !== Node.ELEMENT_NODE) {
      element = null
    }
  }

  return list
}




var names = [
  'matches',
  'webkitMatchesSelector',
  'mozMatchesSelector',
  'msMatchesSelector',
]
var name = null

function findMethodName(element) {
  names.some(function (_name) {
    if (!element[_name]) {
      return false
    }

    name = _name
    return true
  })
}

function elementMatches(element, selector) {
  if (!name) {
    findMethodName(element)
  }

  return element[name](selector)
}


var platform = JSON.parse(JSON.stringify(_platform))


var os = platform.os.family || ''
var ANDROID = os === 'Android'
var WINDOWS = os.slice(0, 7) === 'Windows'
var OSX = os === 'OS X'
var IOS = os === 'iOS'


var BLINK = platform.layout === 'Blink'
var GECKO = platform.layout === 'Gecko'
var TRIDENT = platform.layout === 'Trident'
var EDGE = platform.layout === 'EdgeHTML'
var WEBKIT = platform.layout === 'WebKit'


var version = parseFloat(platform.version)
var majorVersion = Math.floor(version)
platform.majorVersion = majorVersion

platform.is = {
  
  ANDROID: ANDROID,
  WINDOWS: WINDOWS,
  OSX: OSX,
  IOS: IOS,
  
  BLINK: BLINK, 
  GECKO: GECKO, 
  TRIDENT: TRIDENT, 
  EDGE: EDGE, 
  WEBKIT: WEBKIT, 
  
  IE9: TRIDENT && majorVersion === 9,
  IE10: TRIDENT && majorVersion === 10,
  IE11: TRIDENT && majorVersion === 11,
}

function before() {
  var data = {
    
    activeElement: document.activeElement,
    
    windowScrollTop: window.scrollTop,
    windowScrollLeft: window.scrollLeft,
    bodyScrollTop: document.body.scrollTop,
    bodyScrollLeft: document.body.scrollLeft,
  }

  
  
  var iframe = document.createElement('iframe')
  iframe.setAttribute(
    'style',
    'position:absolute; position:fixed; top:0; left:-2px; width:1px; height:1px; overflow:hidden;'
  )
  iframe.setAttribute('aria-live', 'off')
  iframe.setAttribute('aria-busy', 'true')
  iframe.setAttribute('aria-hidden', 'true')
  document.body.appendChild(iframe)

  var _window = iframe.contentWindow
  var _document = _window.document

  _document.open()
  _document.close()
  var wrapper = _document.createElement('div')
  _document.body.appendChild(wrapper)

  data.iframe = iframe
  data.wrapper = wrapper
  data.window = _window
  data.document = _document

  return data
}









function test(data, options) {
  
  data.wrapper.innerHTML = ''
  
  var element =
    typeof options.element === 'string'
      ? data.document.createElement(options.element)
      : options.element(data.wrapper, data.document)
  
  
  var focus =
    options.mutate && options.mutate(element, data.wrapper, data.document)
  if (!focus && focus !== false) {
    focus = element
  }
  
  !element.parentNode && data.wrapper.appendChild(element)
  
  focus && focus.focus && focus.focus()
  
  return options.validate
    ? options.validate(element, focus, data.document)
    : data.document.activeElement === focus
}

function after(data) {
  
  if (data.activeElement === document.body) {
    document.activeElement &&
    document.activeElement.blur &&
    document.activeElement.blur()
    if (platform.is.IE10) {
      
      document.body.focus()
    }
  } else {
    data.activeElement && data.activeElement.focus && data.activeElement.focus()
  }

  document.body.removeChild(data.iframe)

  
  window.scrollTop = data.windowScrollTop
  window.scrollLeft = data.windowScrollLeft
  document.body.scrollTop = data.bodyScrollTop
  document.body.scrollLeft = data.bodyScrollLeft
}

function detectFocus(tests) {
  var data = before()

  var results = {}
  Object.keys(tests).map(function (key) {
    results[key] = test(data, tests[key])
  })

  after(data)
  return results
}


var version$1 = '1.4.1'



function readLocalStorage(key) {
  
  
  var data = void 0

  try {
    data = window.localStorage && window.localStorage.getItem(key)
    data = data ? JSON.parse(data) : {}
  } catch (e) {
    data = {}
  }

  return data
}

function writeLocalStorage(key, value) {
  if (!document.hasFocus()) {
    
    
    
    try {
      window.localStorage && window.localStorage.removeItem(key)
    } catch (e) {
      
    }

    return
  }

  try {
    window.localStorage &&
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    
  }
}

var userAgent =
  (typeof window !== 'undefined' && window.navigator.userAgent) || ''
var cacheKey = 'ally-supports-cache'
var cache = readLocalStorage(cacheKey)


if (cache.userAgent !== userAgent || cache.version !== version$1) {
  cache = {}
}

cache.userAgent = userAgent
cache.version = version$1

var cache$1 = {
  get: function get() {
    return cache
  },
  set: function set(values) {
    Object.keys(values).forEach(function (key) {
      cache[key] = values[key]
    })

    cache.time = new Date().toISOString()
    writeLocalStorage(cacheKey, cache)
  },
}

function cssShadowPiercingDeepCombinator() {
  var combinator = void 0

  
  
  
  try {
    document.querySelector('html >>> :first-child')
    combinator = '>>>'
  } catch (noArrowArrowArrow) {
    try {
      
      
      document.querySelector('html /deep/ :first-child')
      combinator = '/deep/'
    } catch (noDeep) {
      combinator = ''
    }
  }

  return combinator
}

var gif =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'


var focusAreaImgTabindex = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML =
      '<map name="image-map-tabindex-test">' +
      '<area shape="rect" coords="63,19,144,45"></map>' +
      '<img usemap="#image-map-tabindex-test" tabindex="-1" alt="" src="' +
      gif +
      '">'

    return element.querySelector('area')
  },
}


var focusAreaTabindex = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML =
      '<map name="image-map-tabindex-test">' +
      '<area href="#void" tabindex="-1" shape="rect" coords="63,19,144,45"></map>' +
      '<img usemap="#image-map-tabindex-test" alt="" src="' +
      gif +
      '">'

    return false
  },
  validate: function validate(element, focusTarget, _document) {
    if (platform.is.GECKO) {
      
      
      return true
    }

    var focus = element.querySelector('area')
    focus.focus()
    return _document.activeElement === focus
  },
}


var focusAreaWithoutHref = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML =
      '<map name="image-map-area-href-test">' +
      '<area shape="rect" coords="63,19,144,45"></map>' +
      '<img usemap="#image-map-area-href-test" alt="" src="' +
      gif +
      '">'

    return element.querySelector('area')
  },
  validate: function validate(element, focusTarget, _document) {
    if (platform.is.GECKO) {
      
      
      return true
    }

    return _document.activeElement === focusTarget
  },
}

var focusAudioWithoutControls = {
  name: 'can-focus-audio-without-controls',
  element: 'audio',
  mutate: function mutate(element) {
    try {
      
      element.setAttribute('src', gif)
    } catch (e) {
      
    }
  },
}

var invalidGif =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZ'



var focusBrokenImageMap = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML =
      '<map name="broken-image-map-test"><area href="#void" shape="rect" coords="63,19,144,45"></map>' +
      '<img usemap="#broken-image-map-test" alt="" src="' +
      invalidGif +
      '">'

    return element.querySelector('area')
  },
}


var focusChildrenOfFocusableFlexbox = {
  element: 'div',
  mutate: function mutate(element) {
    element.setAttribute('tabindex', '-1')
    element.setAttribute(
      'style',
      'display: -webkit-flex; display: -ms-flexbox; display: flex;'
    )
    element.innerHTML = '<span style="display: block;">hello</span>'
    return element.querySelector('span')
  },
}





var focusFieldsetDisabled = {
  element: 'fieldset',
  mutate: function mutate(element) {
    element.setAttribute('tabindex', 0)
    element.setAttribute('disabled', 'disabled')
  },
}

var focusFieldset = {
  element: 'fieldset',
  mutate: function mutate(element) {
    element.innerHTML = '<legend>legend</legend><p>content</p>'
  },
}


var focusFlexboxContainer = {
  element: 'span',
  mutate: function mutate(element) {
    element.setAttribute(
      'style',
      'display: -webkit-flex; display: -ms-flexbox; display: flex;'
    )
    element.innerHTML = '<span style="display: block;">hello</span>'
  },
}




var focusFormDisabled = {
  element: 'form',
  mutate: function mutate(element) {
    element.setAttribute('tabindex', 0)
    element.setAttribute('disabled', 'disabled')
  },
}




var focusImgIsmap = {
  element: 'a',
  mutate: function mutate(element) {
    element.href = '#void'
    element.innerHTML = '<img ismap src="' + gif + '" alt="">'
    return element.querySelector('img')
  },
}



var focusImgUsemapTabindex = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML =
      '<map name="image-map-tabindex-test"><area href="#void" shape="rect" coords="63,19,144,45"></map>' +
      '<img usemap="#image-map-tabindex-test" tabindex="-1" alt="" ' +
      'src="' +
      gif +
      '">'

    return element.querySelector('img')
  },
}

var focusInHiddenIframe = {
  element: function element(wrapper, _document) {
    var iframe = _document.createElement('iframe')

    
    wrapper.appendChild(iframe)

    
    var iframeDocument = iframe.contentWindow.document
    iframeDocument.open()
    iframeDocument.close()
    return iframe
  },
  mutate: function mutate(iframe) {
    iframe.style.visibility = 'hidden'

    var iframeDocument = iframe.contentWindow.document
    var input = iframeDocument.createElement('input')
    iframeDocument.body.appendChild(input)
    return input
  },
  validate: function validate(iframe) {
    var iframeDocument = iframe.contentWindow.document
    var focus = iframeDocument.querySelector('input')
    return iframeDocument.activeElement === focus
  },
}

var result = !platform.is.WEBKIT

function focusInZeroDimensionObject() {
  return result
}



var focusInvalidTabindex = {
  element: 'div',
  mutate: function mutate(element) {
    element.setAttribute('tabindex', 'invalid-value')
  },
}

var focusLabelTabindex = {
  element: 'label',
  mutate: function mutate(element) {
    element.setAttribute('tabindex', '-1')
  },
  validate: function validate(element, focusTarget, _document) {
    
    
    var variableToPreventDeadCodeElimination = element.offsetHeight
    
    element.focus()
    return _document.activeElement === element
  },
}

var svg =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtb' +
  'G5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiBpZD0ic3ZnIj48dGV4dCB4PSIxMCIgeT0iMjAiIGlkPSJ' +
  'zdmctbGluay10ZXh0Ij50ZXh0PC90ZXh0Pjwvc3ZnPg=='



var focusObjectSvgHidden = {
  element: 'object',
  mutate: function mutate(element) {
    element.setAttribute('type', 'image/svg+xml')
    element.setAttribute('data', svg)
    element.setAttribute('width', '200')
    element.setAttribute('height', '50')
    element.style.visibility = 'hidden'
  },
}



var focusObjectSvg = {
  name: 'can-focus-object-svg',
  element: 'object',
  mutate: function mutate(element) {
    element.setAttribute('type', 'image/svg+xml')
    element.setAttribute('data', svg)
    element.setAttribute('width', '200')
    element.setAttribute('height', '50')
  },
  validate: function validate(element, focusTarget, _document) {
    if (platform.is.GECKO) {
      
      
      return true
    }

    return _document.activeElement === element
  },
}


var result$1 = !platform.is.IE9

function focusObjectSwf() {
  return result$1
}

var focusRedirectImgUsemap = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML =
      '<map name="focus-redirect-img-usemap"><area href="#void" shape="rect" coords="63,19,144,45"></map>' +
      '<img usemap="#focus-redirect-img-usemap" alt="" ' +
      'src="' +
      gif +
      '">'

    
    return element.querySelector('img')
  },
  validate: function validate(element, focusTarget, _document) {
    var target = element.querySelector('area')
    return _document.activeElement === target
  },
}



var focusRedirectLegend = {
  element: 'fieldset',
  mutate: function mutate(element) {
    element.innerHTML =
      '<legend>legend</legend><input tabindex="-1"><input tabindex="0">'
    
    return false
  },
  validate: function validate(element, focusTarget, _document) {
    var focusable = element.querySelector('input[tabindex="-1"]')
    var tabbable = element.querySelector('input[tabindex="0"]')

    
    
    element.focus()

    element.querySelector('legend').focus()
    return (
      (_document.activeElement === focusable && 'focusable') ||
      (_document.activeElement === tabbable && 'tabbable') ||
      ''
    )
  },
}


var focusScrollBody = {
  element: 'div',
  mutate: function mutate(element) {
    element.setAttribute('style', 'width: 100px; height: 50px; overflow: auto;')
    element.innerHTML =
      '<div style="width: 500px; height: 40px;">scrollable content</div>'
    return element.querySelector('div')
  },
}


var focusScrollContainerWithoutOverflow = {
  element: 'div',
  mutate: function mutate(element) {
    element.setAttribute('style', 'width: 100px; height: 50px;')
    element.innerHTML =
      '<div style="width: 500px; height: 40px;">scrollable content</div>'
  },
}


var focusScrollContainer = {
  element: 'div',
  mutate: function mutate(element) {
    element.setAttribute('style', 'width: 100px; height: 50px; overflow: auto;')
    element.innerHTML =
      '<div style="width: 500px; height: 40px;">scrollable content</div>'
  },
}

var focusSummary = {
  element: 'details',
  mutate: function mutate(element) {
    element.innerHTML = '<summary>foo</summary><p>content</p>'
    return element.firstElementChild
  },
}

function makeFocusableForeignObject() {
  var fragment = document.createElement('div')
  fragment.innerHTML =
    '<svg><foreignObject width="30" height="30">\n      <input type="text"/>\n  </foreignObject></svg>'

  return fragment.firstChild.firstChild
}

function focusSvgForeignObjectHack(element) {
  
  
  
  var isSvgElement =
    element.ownerSVGElement || element.nodeName.toLowerCase() === 'svg'
  if (!isSvgElement) {
    return false
  }

  
  var foreignObject = makeFocusableForeignObject()
  element.appendChild(foreignObject)
  var input = foreignObject.querySelector('input')
  input.focus()

  
  
  
  
  input.disabled = true

  
  element.removeChild(foreignObject)
  return true
}

function generate(element) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">' +
    element +
    '</svg>'
  )
}

function focus(element) {
  if (element.focus) {
    return
  }

  try {
    HTMLElement.prototype.focus.call(element)
  } catch (e) {
    focusSvgForeignObjectHack(element)
  }
}

function validate(element, focusTarget, _document) {
  focus(focusTarget)
  return _document.activeElement === focusTarget
}

var focusSvgFocusableAttribute = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML = generate('<text focusable="true">a</text>')
    return element.querySelector('text')
  },
  validate: validate,
}

var focusSvgTabindexAttribute = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML = generate('<text tabindex="0">a</text>')
    return element.querySelector('text')
  },
  validate: validate,
}

var focusSvgNegativeTabindexAttribute = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML = generate('<text tabindex="-1">a</text>')
    return element.querySelector('text')
  },
  validate: validate,
}

var focusSvgUseTabindex = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML = generate(
      [
        '<g id="ally-test-target"><a xlink:href="#void"><text>link</text></a></g>',
        '<use xlink:href="#ally-test-target" x="0" y="0" tabindex="-1" />',
      ].join('')
    )

    return element.querySelector('use')
  },
  validate: validate,
}

var focusSvgForeignobjectTabindex = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML = generate(
      '<foreignObject tabindex="-1"><input type="text" /></foreignObject>'
    )
    
    return (
      element.querySelector('foreignObject') ||
      element.getElementsByTagName('foreignObject')[0]
    )
  },
  validate: validate,
}






var result$2 = Boolean(
  platform.is.GECKO &&
  typeof SVGElement !== 'undefined' &&
  SVGElement.prototype.focus
)

function focusSvgInIframe() {
  return result$2
}

var focusSvg = {
  element: 'div',
  mutate: function mutate(element) {
    element.innerHTML = generate('')
    return element.firstChild
  },
  validate: validate,
}



var focusTabindexTrailingCharacters = {
  element: 'div',
  mutate: function mutate(element) {
    element.setAttribute('tabindex', '3x')
  },
}

var focusTable = {
  element: 'table',
  mutate: function mutate(element, wrapper, _document) {
    
    
    
    var fragment = _document.createDocumentFragment()
    fragment.innerHTML = '<tr><td>cell</td></tr>'
    element.appendChild(fragment)
  },
}

var focusVideoWithoutControls = {
  element: 'video',
  mutate: function mutate(element) {
    try {
      
      element.setAttribute('src', gif)
    } catch (e) {
      
    }
  },
}


var result$3 = platform.is.GECKO || platform.is.TRIDENT || platform.is.EDGE

function tabsequenceAreaAtImgPosition() {
  return result$3
}

var testCallbacks = {
  cssShadowPiercingDeepCombinator: cssShadowPiercingDeepCombinator,
  focusInZeroDimensionObject: focusInZeroDimensionObject,
  focusObjectSwf: focusObjectSwf,
  focusSvgInIframe: focusSvgInIframe,
  tabsequenceAreaAtImgPosition: tabsequenceAreaAtImgPosition,
}

var testDescriptions = {
  focusAreaImgTabindex: focusAreaImgTabindex,
  focusAreaTabindex: focusAreaTabindex,
  focusAreaWithoutHref: focusAreaWithoutHref,
  focusAudioWithoutControls: focusAudioWithoutControls,
  focusBrokenImageMap: focusBrokenImageMap,
  focusChildrenOfFocusableFlexbox: focusChildrenOfFocusableFlexbox,
  focusFieldsetDisabled: focusFieldsetDisabled,
  focusFieldset: focusFieldset,
  focusFlexboxContainer: focusFlexboxContainer,
  focusFormDisabled: focusFormDisabled,
  focusImgIsmap: focusImgIsmap,
  focusImgUsemapTabindex: focusImgUsemapTabindex,
  focusInHiddenIframe: focusInHiddenIframe,
  focusInvalidTabindex: focusInvalidTabindex,
  focusLabelTabindex: focusLabelTabindex,
  focusObjectSvg: focusObjectSvg,
  focusObjectSvgHidden: focusObjectSvgHidden,
  focusRedirectImgUsemap: focusRedirectImgUsemap,
  focusRedirectLegend: focusRedirectLegend,
  focusScrollBody: focusScrollBody,
  focusScrollContainerWithoutOverflow: focusScrollContainerWithoutOverflow,
  focusScrollContainer: focusScrollContainer,
  focusSummary: focusSummary,
  focusSvgFocusableAttribute: focusSvgFocusableAttribute,
  focusSvgTabindexAttribute: focusSvgTabindexAttribute,
  focusSvgNegativeTabindexAttribute: focusSvgNegativeTabindexAttribute,
  focusSvgUseTabindex: focusSvgUseTabindex,
  focusSvgForeignobjectTabindex: focusSvgForeignobjectTabindex,
  focusSvg: focusSvg,
  focusTabindexTrailingCharacters: focusTabindexTrailingCharacters,
  focusTable: focusTable,
  focusVideoWithoutControls: focusVideoWithoutControls,
}

function executeTests() {
  var results = detectFocus(testDescriptions)
  Object.keys(testCallbacks).forEach(function (key) {
    results[key] = testCallbacks[key]()
  })

  return results
}

var supportsCache = null

function _supports() {
  if (supportsCache) {
    return supportsCache
  }

  supportsCache = cache$1.get()
  if (!supportsCache.time) {
    cache$1.set(executeTests())
    supportsCache = cache$1.get()
  }

  return supportsCache
}

var supports = void 0



var validIntegerPatternNoTrailing = /^\s*(-|\+)?[0-9]+\s*$/
var validIntegerPatternWithTrailing = /^\s*(-|\+)?[0-9]+.*$/

function isValidTabindex(context) {
  if (!supports) {
    supports = _supports()
  }

  var validIntegerPattern = supports.focusTabindexTrailingCharacters
    ? validIntegerPatternWithTrailing
    : validIntegerPatternNoTrailing

  var element = contextToElement({
    label: 'is/valid-tabindex',
    resolveDocument: true,
    context: context,
  })

  
  
  var hasTabindex = element.hasAttribute('tabindex')
  var hasTabIndex = element.hasAttribute('tabIndex')

  if (!hasTabindex && !hasTabIndex) {
    return false
  }

  
  var isSvgElement =
    element.ownerSVGElement || element.nodeName.toLowerCase() === 'svg'
  if (isSvgElement && !supports.focusSvgTabindexAttribute) {
    return false
  }

  
  if (supports.focusInvalidTabindex) {
    return true
  }

  
  var tabindex = element.getAttribute(hasTabindex ? 'tabindex' : 'tabIndex')
  
  
  if (tabindex === '-32768') {
    return false
  }

  return Boolean(tabindex && validIntegerPattern.test(tabindex))
}

function tabindexValue(element) {
  if (!isValidTabindex(element)) {
    return null
  }

  
  
  var hasTabindex = element.hasAttribute('tabindex')
  var attributeName = hasTabindex ? 'tabindex' : 'tabIndex'

  
  var tabindex = parseInt(element.getAttribute(attributeName), 10)
  return isNaN(tabindex) ? -1 : tabindex
}





function isUserModifyWritable(style) {
  
  
  var userModify = style.webkitUserModify || ''
  return Boolean(userModify && userModify.indexOf('write') !== -1)
}

function hasCssOverflowScroll(style) {
  return [
    style.getPropertyValue('overflow'),
    style.getPropertyValue('overflow-x'),
    style.getPropertyValue('overflow-y'),
  ].some(function (overflow) {
    return overflow === 'auto' || overflow === 'scroll'
  })
}

function hasCssDisplayFlex(style) {
  return style.display.indexOf('flex') > -1
}

function isScrollableContainer(element, nodeName, parentNodeName, parentStyle) {
  if (nodeName !== 'div' && nodeName !== 'span') {
    
    
    
    return false
  }

  if (
    parentNodeName &&
    parentNodeName !== 'div' &&
    parentNodeName !== 'span' &&
    !hasCssOverflowScroll(parentStyle)
  ) {
    return false
  }

  return (
    element.offsetHeight < element.scrollHeight ||
    element.offsetWidth < element.scrollWidth
  )
}

var supports$1 = void 0

function isFocusRelevantRules() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    _ref$except = _ref.except,
    except =
      _ref$except === undefined
        ? {
          flexbox: false,
          scrollable: false,
          shadow: false,
        }
        : _ref$except

  if (!supports$1) {
    supports$1 = _supports()
  }

  var element = contextToElement({
    label: 'is/focus-relevant',
    resolveDocument: true,
    context: context,
  })

  if (!except.shadow && element.shadowRoot) {
    
    return true
  }

  var nodeName = element.nodeName.toLowerCase()

  if (nodeName === 'input' && element.type === 'hidden') {
    
    return false
  }

  if (
    nodeName === 'input' ||
    nodeName === 'select' ||
    nodeName === 'button' ||
    nodeName === 'textarea'
  ) {
    return true
  }

  if (nodeName === 'legend' && supports$1.focusRedirectLegend) {
    
    return true
  }

  if (nodeName === 'label') {
    
    return true
  }

  if (nodeName === 'area') {
    
    return true
  }

  if (nodeName === 'a' && element.hasAttribute('href')) {
    return true
  }

  if (nodeName === 'object' && element.hasAttribute('usemap')) {
    
    return false
  }

  if (nodeName === 'object') {
    var svgType = element.getAttribute('type')
    if (!supports$1.focusObjectSvg && svgType === 'image/svg+xml') {
      
      return false
    } else if (
      !supports$1.focusObjectSwf &&
      svgType === 'application/x-shockwave-flash'
    ) {
      
      return false
    }
  }

  if (nodeName === 'iframe' || nodeName === 'object') {
    
    return true
  }

  if (nodeName === 'embed' || nodeName === 'keygen') {
    
    
    return true
  }

  if (element.hasAttribute('contenteditable')) {
    
    return true
  }

  if (
    nodeName === 'audio' &&
    (supports$1.focusAudioWithoutControls || element.hasAttribute('controls'))
  ) {
    return true
  }

  if (
    nodeName === 'video' &&
    (supports$1.focusVideoWithoutControls || element.hasAttribute('controls'))
  ) {
    return true
  }

  if (supports$1.focusSummary && nodeName === 'summary') {
    return true
  }

  var validTabindex = isValidTabindex(element)

  if (nodeName === 'img' && element.hasAttribute('usemap')) {
    
    
    return (
      (validTabindex && supports$1.focusImgUsemapTabindex) ||
      supports$1.focusRedirectImgUsemap
    )
  }

  if (supports$1.focusTable && (nodeName === 'table' || nodeName === 'td')) {
    
    return true
  }

  if (supports$1.focusFieldset && nodeName === 'fieldset') {
    
    return true
  }

  var isSvgElement = nodeName === 'svg'
  var isSvgContent = element.ownerSVGElement
  var focusableAttribute = element.getAttribute('focusable')
  var tabindex = tabindexValue(element)

  if (
    nodeName === 'use' &&
    tabindex !== null &&
    !supports$1.focusSvgUseTabindex
  ) {
    
    return false
  }

  if (nodeName === 'foreignobject') {
    
    return tabindex !== null && supports$1.focusSvgForeignobjectTabindex
  }

  if (elementMatches(element, 'svg a') && element.hasAttribute('xlink:href')) {
    return true
  }

  if (
    (isSvgElement || isSvgContent) &&
    element.focus &&
    !supports$1.focusSvgNegativeTabindexAttribute &&
    tabindex < 0
  ) {
    
    
    
    return false
  }

  if (isSvgElement) {
    return (
      validTabindex ||
      supports$1.focusSvg ||
      supports$1.focusSvgInIframe ||
      
      Boolean(
        supports$1.focusSvgFocusableAttribute &&
        focusableAttribute &&
        focusableAttribute === 'true'
      )
    )
  }

  if (isSvgContent) {
    if (supports$1.focusSvgTabindexAttribute && validTabindex) {
      return true
    }

    if (supports$1.focusSvgFocusableAttribute) {
      
      return focusableAttribute === 'true'
    }
  }

  
  if (validTabindex) {
    return true
  }

  var style = window.getComputedStyle(element, null)
  if (isUserModifyWritable(style)) {
    return true
  }

  if (
    supports$1.focusImgIsmap &&
    nodeName === 'img' &&
    element.hasAttribute('ismap')
  ) {
    
    
    var hasLinkParent = getParents({ context: element }).some(function (
      parent
    ) {
      return (
        parent.nodeName.toLowerCase() === 'a' && parent.hasAttribute('href')
      )
    })

    if (hasLinkParent) {
      return true
    }
  }

  
  if (!except.scrollable && supports$1.focusScrollContainer) {
    if (supports$1.focusScrollContainerWithoutOverflow) {
      
      
      
      if (isScrollableContainer(element, nodeName)) {
        return true
      }
    } else if (hasCssOverflowScroll(style)) {
      
      
      return true
    }
  }

  if (
    !except.flexbox &&
    supports$1.focusFlexboxContainer &&
    hasCssDisplayFlex(style)
  ) {
    
    return true
  }

  var parent = element.parentElement
  if (!except.scrollable && parent) {
    var parentNodeName = parent.nodeName.toLowerCase()
    var parentStyle = window.getComputedStyle(parent, null)
    if (
      supports$1.focusScrollBody &&
      isScrollableContainer(parent, nodeName, parentNodeName, parentStyle)
    ) {
      
      
      return true
    }

    
    if (supports$1.focusChildrenOfFocusableFlexbox) {
      if (hasCssDisplayFlex(parentStyle)) {
        return true
      }
    }
  }

  
  
  

  return false
}


isFocusRelevantRules.except = function () {
  var except =
    arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {}

  var isFocusRelevant = function isFocusRelevant(context) {
    return isFocusRelevantRules({
      context: context,
      except: except,
    })
  }

  isFocusRelevant.rules = isFocusRelevantRules
  return isFocusRelevant
}


var isFocusRelevant = isFocusRelevantRules.except({})

function findIndex(array, callback) {
  
  if (array.findIndex) {
    return array.findIndex(callback)
  }

  var length = array.length

  
  if (length === 0) {
    return -1
  }

  
  for (var i = 0; i < length; i++) {
    if (callback(array[i], i, array)) {
      return i
    }
  }

  return -1
}

function getContentDocument(node) {
  try {
    
    return (
      node.contentDocument ||
      
      (node.contentWindow && node.contentWindow.document) ||
      
      (node.getSVGDocument && node.getSVGDocument()) ||
      null
    )
  } catch (e) {
    
    
    return null
  }
}

function getWindow(node) {
  var _document = getDocument(node)
  return _document.defaultView || window
}

var shadowPrefix = void 0

function selectInShadows(selector) {
  if (typeof shadowPrefix !== 'string') {
    var operator = cssShadowPiercingDeepCombinator()
    if (operator) {
      shadowPrefix = ', html ' + operator + ' '
    }
  }

  if (!shadowPrefix) {
    return selector
  }

  return (
    selector +
    shadowPrefix +
    selector
      .replace(/\s*,\s*/g, ',')
      .split(',')
      .join(shadowPrefix)
  )
}

var selector = void 0

function findDocumentHostElement(_window) {
  if (!selector) {
    selector = selectInShadows('object, iframe')
  }

  if (_window._frameElement !== undefined) {
    return _window._frameElement
  }

  _window._frameElement = null

  var potentialHosts = _window.parent.document.querySelectorAll(selector)
  ;[].some.call(potentialHosts, function (element) {
    var _document = getContentDocument(element)
    if (_document !== _window.document) {
      return false
    }

    _window._frameElement = element
    return true
  })

  return _window._frameElement
}

function getFrameElement(element) {
  var _window = getWindow(element)
  if (!_window.parent || _window.parent === _window) {
    
    
    return null
  }

  try {
    
    
    return _window.frameElement || findDocumentHostElement(_window)
  } catch (e) {
    return null
  }
}



var notRenderedElementsPattern = /^(area)$/

function computedStyle(element, property) {
  return window.getComputedStyle(element, null).getPropertyValue(property)
}

function notDisplayed(_path) {
  return _path.some(function (element) {
    
    return computedStyle(element, 'display') === 'none'
  })
}

function notVisible(_path) {
  
  
  
  var hidden = findIndex(_path, function (element) {
    var visibility = computedStyle(element, 'visibility')
    return visibility === 'hidden' || visibility === 'collapse'
  })

  if (hidden === -1) {
    
    return false
  }

  var visible = findIndex(_path, function (element) {
    return computedStyle(element, 'visibility') === 'visible'
  })

  if (visible === -1) {
    
    return true
  }

  if (hidden < visible) {
    
    return true
  }

  
  return false
}

function collapsedParent(_path) {
  var offset = 1
  if (_path[0].nodeName.toLowerCase() === 'summary') {
    offset = 2
  }

  return _path.slice(offset).some(function (element) {
    
    return (
      element.nodeName.toLowerCase() === 'details' && element.open === false
    )
  })
}

function isVisibleRules() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    _ref$except = _ref.except,
    except =
      _ref$except === undefined
        ? {
          notRendered: false,
          cssDisplay: false,
          cssVisibility: false,
          detailsElement: false,
          browsingContext: false,
        }
        : _ref$except

  var element = contextToElement({
    label: 'is/visible',
    resolveDocument: true,
    context: context,
  })

  var nodeName = element.nodeName.toLowerCase()
  if (!except.notRendered && notRenderedElementsPattern.test(nodeName)) {
    return true
  }

  var _path = getParents({ context: element })

  
  
  
  var isAudioWithoutControls =
    nodeName === 'audio' && !element.hasAttribute('controls')
  if (
    !except.cssDisplay &&
    notDisplayed(isAudioWithoutControls ? _path.slice(1) : _path)
  ) {
    return false
  }

  if (!except.cssVisibility && notVisible(_path)) {
    return false
  }

  if (!except.detailsElement && collapsedParent(_path)) {
    return false
  }

  if (!except.browsingContext) {
    
    
    var frameElement = getFrameElement(element)
    var _isVisible = isVisibleRules.except(except)
    if (frameElement && !_isVisible(frameElement)) {
      return false
    }
  }

  return true
}


isVisibleRules.except = function () {
  var except =
    arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {}

  var isVisible = function isVisible(context) {
    return isVisibleRules({
      context: context,
      except: except,
    })
  }

  isVisible.rules = isVisibleRules
  return isVisible
}


var isVisible = isVisibleRules.except({})

function getMapByName(name, _document) {
  
  
  var map = _document.querySelector('map[name="' + cssEscape(name) + '"]')
  return map || null
}

function getImageOfArea(element) {
  var map = element.parentElement

  if (!map.name || map.nodeName.toLowerCase() !== 'map') {
    return null
  }

  
  

  
  
  
  
  
  var _document = getDocument(element)
  return (
    _document.querySelector('img[usemap="#' + cssEscape(map.name) + '"]') ||
    null
  )
}

var supports$2 = void 0




function isValidArea(context) {
  if (!supports$2) {
    supports$2 = _supports()
  }

  var element = contextToElement({
    label: 'is/valid-area',
    context: context,
  })

  var nodeName = element.nodeName.toLowerCase()
  if (nodeName !== 'area') {
    return false
  }

  var hasTabindex = element.hasAttribute('tabindex')
  if (!supports$2.focusAreaTabindex && hasTabindex) {
    
    return false
  }

  var img = getImageOfArea(element)
  if (!img || !isVisible(img)) {
    return false
  }

  
  
  if (
    !supports$2.focusBrokenImageMap &&
    (!img.complete ||
      !img.naturalHeight ||
      img.offsetWidth <= 0 ||
      img.offsetHeight <= 0)
  ) {
    return false
  }

  
  if (!supports$2.focusAreaWithoutHref && !element.href) {
    
    
    return (
      (supports$2.focusAreaTabindex && hasTabindex) ||
      (supports$2.focusAreaImgTabindex && img.hasAttribute('tabindex'))
    )
  }

  
  var childOfInteractive = getParents({ context: img })
    .slice(1)
    .some(function (_element) {
      var name = _element.nodeName.toLowerCase()
      return name === 'button' || name === 'a'
    })

  if (childOfInteractive) {
    return false
  }

  return true
}

var supports$3 = void 0


var disabledElementsPattern = void 0
var disabledElements = {
  input: true,
  select: true,
  textarea: true,
  button: true,
  fieldset: true,
  form: true,
}

function isNativeDisabledSupported(context) {
  if (!supports$3) {
    supports$3 = _supports()

    if (supports$3.focusFieldsetDisabled) {
      delete disabledElements.fieldset
    }

    if (supports$3.focusFormDisabled) {
      delete disabledElements.form
    }

    disabledElementsPattern = new RegExp(
      '^(' + Object.keys(disabledElements).join('|') + ')$'
    )
  }

  var element = contextToElement({
    label: 'is/native-disabled-supported',
    context: context,
  })

  var nodeName = element.nodeName.toLowerCase()
  return Boolean(disabledElementsPattern.test(nodeName))
}

var supports$4 = void 0

function isDisabledFieldset(element) {
  var nodeName = element.nodeName.toLowerCase()
  return nodeName === 'fieldset' && element.disabled
}

function isDisabledForm(element) {
  var nodeName = element.nodeName.toLowerCase()
  return nodeName === 'form' && element.disabled
}

function isDisabled(context) {
  if (!supports$4) {
    supports$4 = _supports()
  }

  var element = contextToElement({
    label: 'is/disabled',
    context: context,
  })

  if (element.hasAttribute('data-ally-disabled')) {
    
    return true
  }

  if (!isNativeDisabledSupported(element)) {
    
    return false
  }

  if (element.disabled) {
    
    return true
  }

  var parents = getParents({ context: element })
  if (parents.some(isDisabledFieldset)) {
    
    return true
  }

  if (!supports$4.focusFormDisabled && parents.some(isDisabledForm)) {
    
    return true
  }

  return false
}

function isOnlyTabbableRules() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    _ref$except = _ref.except,
    except =
      _ref$except === undefined
        ? {
          onlyFocusableBrowsingContext: false,
          visible: false,
        }
        : _ref$except

  var element = contextToElement({
    label: 'is/only-tabbable',
    resolveDocument: true,
    context: context,
  })

  if (!except.visible && !isVisible(element)) {
    return false
  }

  if (
    !except.onlyFocusableBrowsingContext &&
    (platform.is.GECKO || platform.is.TRIDENT || platform.is.EDGE)
  ) {
    var frameElement = getFrameElement(element)
    if (frameElement) {
      if (tabindexValue(frameElement) < 0) {
        
        
        return false
      }
    }
  }

  var nodeName = element.nodeName.toLowerCase()
  var tabindex = tabindexValue(element)

  if (nodeName === 'label' && platform.is.GECKO) {
    
    return tabindex !== null && tabindex >= 0
  }

  
  
  
  if (platform.is.GECKO && element.ownerSVGElement && !element.focus) {
    if (nodeName === 'a' && element.hasAttribute('xlink:href')) {
      
      if (platform.is.GECKO) {
        return true
      }
    }
  }

  return false
}


isOnlyTabbableRules.except = function () {
  var except =
    arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {}

  var isOnlyTabbable = function isOnlyTabbable(context) {
    return isOnlyTabbableRules({
      context: context,
      except: except,
    })
  }

  isOnlyTabbable.rules = isOnlyTabbableRules
  return isOnlyTabbable
}


var isOnlyTabbable = isOnlyTabbableRules.except({})

var supports$5 = void 0

function isOnlyFocusRelevant(element) {
  var nodeName = element.nodeName.toLowerCase()
  if (nodeName === 'embed' || nodeName === 'keygen') {
    
    
    return true
  }

  var _tabindex = tabindexValue(element)
  if (element.shadowRoot && _tabindex === null) {
    
    
    return true
  }

  if (nodeName === 'label') {
    
    
    
    
    return !supports$5.focusLabelTabindex || _tabindex === null
  }

  if (nodeName === 'legend') {
    return _tabindex === null
  }

  if (
    supports$5.focusSvgFocusableAttribute &&
    (element.ownerSVGElement || nodeName === 'svg')
  ) {
    
    var focusableAttribute = element.getAttribute('focusable')
    return focusableAttribute && focusableAttribute === 'false'
  }

  if (nodeName === 'img' && element.hasAttribute('usemap')) {
    
    
    return _tabindex === null || !supports$5.focusImgUsemapTabindex
  }

  if (nodeName === 'area') {
    
    
    return !isValidArea(element)
  }

  return false
}

function isFocusableRules() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    _ref$except = _ref.except,
    except =
      _ref$except === undefined
        ? {
          disabled: false,
          visible: false,
          onlyTabbable: false,
        }
        : _ref$except

  if (!supports$5) {
    supports$5 = _supports()
  }

  var _isOnlyTabbable = isOnlyTabbable.rules.except({
    onlyFocusableBrowsingContext: true,
    visible: except.visible,
  })

  var element = contextToElement({
    label: 'is/focusable',
    resolveDocument: true,
    context: context,
  })

  var focusRelevant = isFocusRelevant.rules({
    context: element,
    except: except,
  })

  if (!focusRelevant || isOnlyFocusRelevant(element)) {
    return false
  }

  if (!except.disabled && isDisabled(element)) {
    return false
  }

  if (!except.onlyTabbable && _isOnlyTabbable(element)) {
    
    return false
  }

  
  if (!except.visible) {
    var visibilityOptions = {
      context: element,
      except: {},
    }

    if (supports$5.focusInHiddenIframe) {
      
      visibilityOptions.except.browsingContext = true
    }

    if (supports$5.focusObjectSvgHidden) {
      
      
      var _nodeName2 = element.nodeName.toLowerCase()
      if (_nodeName2 === 'object') {
        visibilityOptions.except.cssVisibility = true
      }
    }

    if (!isVisible.rules(visibilityOptions)) {
      return false
    }
  }

  var frameElement = getFrameElement(element)
  if (frameElement) {
    var _nodeName = frameElement.nodeName.toLowerCase()
    if (_nodeName === 'object' && !supports$5.focusInZeroDimensionObject) {
      if (!frameElement.offsetWidth || !frameElement.offsetHeight) {
        
        return false
      }
    }
  }

  var nodeName = element.nodeName.toLowerCase()
  if (
    nodeName === 'svg' &&
    supports$5.focusSvgInIframe &&
    !frameElement &&
    element.getAttribute('tabindex') === null
  ) {
    return false
  }

  return true
}


isFocusableRules.except = function () {
  var except =
    arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {}

  var isFocusable = function isFocusable(context) {
    return isFocusableRules({
      context: context,
      except: except,
    })
  }

  isFocusable.rules = isFocusableRules
  return isFocusable
}


var isFocusable = isFocusableRules.except({})

function createFilter(condition) {
  
  var filter = function filter(node) {
    if (node.shadowRoot) {
      
      
      return NodeFilter.FILTER_ACCEPT
    }

    if (condition(node)) {
      
      return NodeFilter.FILTER_ACCEPT
    }

    return NodeFilter.FILTER_SKIP
  }
  
  
  filter.acceptNode = filter
  return filter
}

var PossiblyFocusableFilter = createFilter(isFocusRelevant)

function queryFocusableStrict() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    includeContext = _ref.includeContext,
    includeOnlyTabbable = _ref.includeOnlyTabbable,
    strategy = _ref.strategy

  if (!context) {
    context = document.documentElement
  }

  var _isFocusable = isFocusable.rules.except({
    onlyTabbable: includeOnlyTabbable,
  })

  var _document = getDocument(context)
  
  var walker = _document.createTreeWalker(
    
    context,
    
    NodeFilter.SHOW_ELEMENT,
    
    strategy === 'all' ? PossiblyFocusableFilter : createFilter(_isFocusable),
    
    false
  )

  var list = []

  while (walker.nextNode()) {
    if (walker.currentNode.shadowRoot) {
      if (_isFocusable(walker.currentNode)) {
        list.push(walker.currentNode)
      }

      list = list.concat(
        queryFocusableStrict({
          context: walker.currentNode.shadowRoot,
          includeOnlyTabbable: includeOnlyTabbable,
          strategy: strategy,
        })
      )
    } else {
      list.push(walker.currentNode)
    }
  }

  
  if (includeContext) {
    if (strategy === 'all') {
      if (isFocusRelevant(context)) {
        list.unshift(context)
      }
    } else if (_isFocusable(context)) {
      list.unshift(context)
    }
  }

  return list
}


var supports$6 = void 0

var selector$1 = void 0

function selector$2() {
  if (!supports$6) {
    supports$6 = _supports()
  }

  if (typeof selector$1 === 'string') {
    return selector$1
  }

  
  selector$1 =
    '' +
    
    (supports$6.focusTable ? 'table, td,' : '') +
    
    (supports$6.focusFieldset ? 'fieldset,' : '') +
    
    
    
    'svg a,' +
    
    
    'a[href],' +
    
    'area[href],' +
    
    'input, select, textarea, button,' +
    
    'iframe, object, embed,' +
    
    'keygen,' +
    (supports$6.focusAudioWithoutControls ? 'audio,' : 'audio[controls],') +
    (supports$6.focusVideoWithoutControls ? 'video,' : 'video[controls],') +
    (supports$6.focusSummary ? 'summary,' : '') +
    
    '[tabindex],' +
    
    '[contenteditable]'

  
  selector$1 = selectInShadows(selector$1)

  return selector$1
}

function queryFocusableQuick() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    includeContext = _ref.includeContext,
    includeOnlyTabbable = _ref.includeOnlyTabbable

  var _selector = selector$2()
  var elements = context.querySelectorAll(_selector)
  

  var _isFocusable = isFocusable.rules.except({
    onlyTabbable: includeOnlyTabbable,
  })

  var result = [].filter.call(elements, _isFocusable)

  
  if (includeContext && _isFocusable(context)) {
    result.unshift(context)
  }

  return result
}

function queryFocusable() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    includeContext = _ref.includeContext,
    includeOnlyTabbable = _ref.includeOnlyTabbable,
    _ref$strategy = _ref.strategy,
    strategy = _ref$strategy === undefined ? 'quick' : _ref$strategy

  var element = contextToElement({
    label: 'query/focusable',
    resolveDocument: true,
    defaultToDocument: true,
    context: context,
  })

  var options = {
    context: element,
    includeContext: includeContext,
    includeOnlyTabbable: includeOnlyTabbable,
    strategy: strategy,
  }

  if (strategy === 'quick') {
    return queryFocusableQuick(options)
  } else if (strategy === 'strict' || strategy === 'all') {
    return queryFocusableStrict(options)
  }

  throw new TypeError(
    'query/focusable requires option.strategy to be one of ["quick", "strict", "all"]'
  )
}

var supports$7 = void 0



var focusableElementsPattern = /^(fieldset|table|td|body)$/

function isTabbableRules() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    _ref$except = _ref.except,
    except =
      _ref$except === undefined
        ? {
          flexbox: false,
          scrollable: false,
          shadow: false,
          visible: false,
          onlyTabbable: false,
        }
        : _ref$except

  if (!supports$7) {
    supports$7 = _supports()
  }

  var element = contextToElement({
    label: 'is/tabbable',
    resolveDocument: true,
    context: context,
  })

  if (platform.is.BLINK && platform.is.ANDROID && platform.majorVersion > 42) {
    
    
    
    return false
  }

  var frameElement = getFrameElement(element)
  if (frameElement) {
    if (platform.is.WEBKIT && platform.is.IOS) {
      
      return false
    }

    
    
    if (tabindexValue(frameElement) < 0) {
      return false
    }

    if (
      !except.visible &&
      (platform.is.BLINK || platform.is.WEBKIT) &&
      !isVisible(frameElement)
    ) {
      
      return false
    }

    
    
    var frameNodeName = frameElement.nodeName.toLowerCase()
    if (frameNodeName === 'object') {
      var isFixedBlink =
        (platform.name === 'Chrome' && platform.majorVersion >= 54) ||
        (platform.name === 'Opera' && platform.majorVersion >= 41)

      if (platform.is.WEBKIT || (platform.is.BLINK && !isFixedBlink)) {
        return false
      }
    }
  }

  var nodeName = element.nodeName.toLowerCase()
  var _tabindex = tabindexValue(element)
  var tabindex = _tabindex === null ? null : _tabindex >= 0

  if (
    platform.is.EDGE &&
    platform.majorVersion >= 14 &&
    frameElement &&
    element.ownerSVGElement &&
    _tabindex < 0
  ) {
    
    
    return true
  }

  var hasTabbableTabindexOrNone = tabindex !== false
  var hasTabbableTabindex = _tabindex !== null && _tabindex >= 0

  
  
  if (element.hasAttribute('contenteditable')) {
    
    return hasTabbableTabindexOrNone
  }

  if (focusableElementsPattern.test(nodeName) && tabindex !== true) {
    return false
  }

  if (platform.is.WEBKIT && platform.is.IOS) {
    
    
    var potentiallyTabbable =
      (nodeName === 'input' && element.type === 'text') ||
      element.type === 'password' ||
      nodeName === 'select' ||
      nodeName === 'textarea' ||
      element.hasAttribute('contenteditable')

    if (!potentiallyTabbable) {
      var style = window.getComputedStyle(element, null)
      potentiallyTabbable = isUserModifyWritable(style)
    }

    if (!potentiallyTabbable) {
      return false
    }
  }

  if (nodeName === 'use' && _tabindex !== null) {
    if (
      platform.is.BLINK ||
      (platform.is.WEBKIT && platform.majorVersion === 9)
    ) {
      
      return true
    }
  }

  if (elementMatches(element, 'svg a') && element.hasAttribute('xlink:href')) {
    if (hasTabbableTabindexOrNone) {
      
      return true
    }

    if (element.focus && !supports$7.focusSvgNegativeTabindexAttribute) {
      
      
      
      return true
    }
  }

  if (
    nodeName === 'svg' &&
    supports$7.focusSvgInIframe &&
    hasTabbableTabindexOrNone
  ) {
    return true
  }

  if (platform.is.TRIDENT || platform.is.EDGE) {
    if (nodeName === 'svg') {
      if (supports$7.focusSvg) {
        
        
        
        return true
      }

      
      return element.hasAttribute('focusable') || hasTabbableTabindex
    }

    if (element.ownerSVGElement) {
      if (supports$7.focusSvgTabindexAttribute && hasTabbableTabindex) {
        return true
      }

      
      return element.hasAttribute('focusable')
    }
  }
  if (element.tabIndex === undefined) {
    return Boolean(except.onlyTabbable)
  }

  if (nodeName === 'audio') {
    if (!element.hasAttribute('controls')) {
      
      return false
    } else if (platform.is.BLINK) {
      
      return true
    }
  }

  if (nodeName === 'video') {
    if (!element.hasAttribute('controls')) {
      if (platform.is.TRIDENT || platform.is.EDGE) {
        
        return false
      }
    } else if (platform.is.BLINK || platform.is.GECKO) {
      
      return true
    }
  }

  if (nodeName === 'object') {
    if (platform.is.BLINK || platform.is.WEBKIT) {
      
      return false
    }
  }

  if (nodeName === 'iframe') {
    
    
    
    
    return false
  }

  if (!except.scrollable && platform.is.GECKO) {
    
    
    var _style = window.getComputedStyle(element, null)
    if (hasCssOverflowScroll(_style)) {
      return hasTabbableTabindexOrNone
    }
  }

  if (platform.is.TRIDENT || platform.is.EDGE) {
    
    
    if (nodeName === 'area') {
      var img = getImageOfArea(element)
      if (img && tabindexValue(img) < 0) {
        return false
      }
    }

    var _style2 = window.getComputedStyle(element, null)
    if (isUserModifyWritable(_style2)) {
      
      return element.tabIndex >= 0
    }

    if (!except.flexbox && hasCssDisplayFlex(_style2)) {
      if (_tabindex !== null) {
        return hasTabbableTabindex
      }

      return (
        isFocusRelevantWithoutFlexbox(element) &&
        isTabbableWithoutFlexbox(element)
      )
    }

    
    
    if (isScrollableContainer(element, nodeName)) {
      return false
    }

    var parent = element.parentElement
    if (parent) {
      var parentNodeName = parent.nodeName.toLowerCase()
      var parentStyle = window.getComputedStyle(parent, null)
      
      if (
        isScrollableContainer(parent, nodeName, parentNodeName, parentStyle)
      ) {
        return false
      }

      
      
      if (hasCssDisplayFlex(parentStyle)) {
        
        return hasTabbableTabindex
      }
    }
  }

  
  return element.tabIndex >= 0
}


isTabbableRules.except = function () {
  var except =
    arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {}

  var isTabbable = function isTabbable(context) {
    return isTabbableRules({
      context: context,
      except: except,
    })
  }

  isTabbable.rules = isTabbableRules
  return isTabbable
}

var isFocusRelevantWithoutFlexbox = isFocusRelevant.rules.except({
  flexbox: true,
})
var isTabbableWithoutFlexbox = isTabbableRules.except({ flexbox: true })


var isTabbable = isTabbableRules.except({})

function queryTabbable() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    includeContext = _ref.includeContext,
    includeOnlyTabbable = _ref.includeOnlyTabbable,
    strategy = _ref.strategy

  var _isTabbable = isTabbable.rules.except({
    onlyTabbable: includeOnlyTabbable,
  })

  return queryFocusable({
    context: context,
    includeContext: includeContext,
    includeOnlyTabbable: includeOnlyTabbable,
    strategy: strategy,
  }).filter(_isTabbable)
}



function compareDomPosition(a, b) {
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1
}

function sortDomOrder(elements) {
  return elements.sort(compareDomPosition)
}

function getFirstSuccessorOffset(list, target) {
  
  return findIndex(list, function (element) {
    return (
      target.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING
    )
  })
}

function findInsertionOffsets(list, elements, resolveElement) {
  
  
  var insertions = []
  elements.forEach(function (element) {
    var replace = true
    var offset = list.indexOf(element)

    if (offset === -1) {
      
      offset = getFirstSuccessorOffset(list, element)
      replace = false
    }

    if (offset === -1) {
      
      
      offset = list.length
    }

    
    var injections = nodeArray(
      resolveElement ? resolveElement(element) : element
    )
    if (!injections.length) {
      
      return
    }

    insertions.push({
      offset: offset,
      replace: replace,
      elements: injections,
    })
  })

  return insertions
}

function insertElementsAtOffsets(list, insertions) {
  
  
  var inserted = 0
  
  
  insertions.sort(function (a, b) {
    return a.offset - b.offset
  })
  insertions.forEach(function (insertion) {
    
    var remove = insertion.replace ? 1 : 0
    var args = [insertion.offset + inserted, remove].concat(insertion.elements)
    list.splice.apply(list, args)
    inserted += insertion.elements.length - remove
  })
}

function mergeInDomOrder() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    list = _ref.list,
    elements = _ref.elements,
    resolveElement = _ref.resolveElement

  
  var _list = list.slice(0)
  
  var _elements = nodeArray(elements).slice(0)
  sortDomOrder(_elements)
  
  
  var insertions = findInsertionOffsets(_list, _elements, resolveElement)
  
  insertElementsAtOffsets(_list, insertions)
  return _list
}

var _createClass = (function () {
  function defineProperties(target, props) {
    for (var i = 0; i < props.length; i++) {
      var descriptor = props[i]
      descriptor.enumerable = descriptor.enumerable || false
      descriptor.configurable = true
      if ('value' in descriptor) descriptor.writable = true
      Object.defineProperty(target, descriptor.key, descriptor)
    }
  }
  return function (Constructor, protoProps, staticProps) {
    if (protoProps) defineProperties(Constructor.prototype, protoProps)
    if (staticProps) defineProperties(Constructor, staticProps)
    return Constructor
  }
})()

function _classCallCheck(instance, Constructor) {
  if (!(instance instanceof Constructor)) {
    throw new TypeError('Cannot call a class as a function')
  }
}

var Maps = (function () {
  function Maps(context) {
    _classCallCheck(this, Maps)

    this._document = getDocument(context)
    this.maps = {}
  }

  _createClass(Maps, [
    {
      key: 'getAreasFor',
      value: function getAreasFor(name) {
        if (!this.maps[name]) {
          
          
          this.addMapByName(name)
        }

        return this.maps[name]
      },
    },
    {
      key: 'addMapByName',
      value: function addMapByName(name) {
        var map = getMapByName(name, this._document)
        if (!map) {
          
          return
        }

        this.maps[map.name] = queryTabbable({ context: map })
      },
    },
    {
      key: 'extractAreasFromList',
      value: function extractAreasFromList(elements) {
        
        
        return elements.filter(function (element) {
          var nodeName = element.nodeName.toLowerCase()
          if (nodeName !== 'area') {
            return true
          }

          var map = element.parentNode
          if (!this.maps[map.name]) {
            this.maps[map.name] = []
          }

          this.maps[map.name].push(element)
          return false
        }, this)
      },
    },
  ])

  return Maps
})()

function sortArea(elements, context) {
  
  
  
  var usemaps = context.querySelectorAll('img[usemap]')
  var maps = new Maps(context)

  
  
  var _elements = maps.extractAreasFromList(elements)

  if (!usemaps.length) {
    
    
    return _elements
  }

  return mergeInDomOrder({
    list: _elements,
    elements: usemaps,
    resolveElement: function resolveElement(image) {
      var name = image.getAttribute('usemap').slice(1)
      return maps.getAreasFor(name)
    },
  })
}

var _createClass$1 = (function () {
  function defineProperties(target, props) {
    for (var i = 0; i < props.length; i++) {
      var descriptor = props[i]
      descriptor.enumerable = descriptor.enumerable || false
      descriptor.configurable = true
      if ('value' in descriptor) descriptor.writable = true
      Object.defineProperty(target, descriptor.key, descriptor)
    }
  }
  return function (Constructor, protoProps, staticProps) {
    if (protoProps) defineProperties(Constructor.prototype, protoProps)
    if (staticProps) defineProperties(Constructor, staticProps)
    return Constructor
  }
})()

function _classCallCheck$1(instance, Constructor) {
  if (!(instance instanceof Constructor)) {
    throw new TypeError('Cannot call a class as a function')
  }
}

var Shadows = (function () {
  function Shadows(context, sortElements) {
    _classCallCheck$1(this, Shadows)

    
    this.context = context
    
    this.sortElements = sortElements
    
    this.hostCounter = 1
    
    this.inHost = {}
    
    this.inDocument = []
    
    this.hosts = {}
    
    this.elements = {}
  }

  

  _createClass$1(Shadows, [
    {
      key: '_registerHost',
      value: function _registerHost(host) {
        if (host._sortingId) {
          return
        }

        
        host._sortingId = 'shadow-' + this.hostCounter++
        this.hosts[host._sortingId] = host

        
        var parentHost = getShadowHost({ context: host })
        if (parentHost) {
          this._registerHost(parentHost)
          this._registerHostParent(host, parentHost)
        } else {
          this.inDocument.push(host)
        }
      },

      
    },
    {
      key: '_registerHostParent',
      value: function _registerHostParent(host, parent) {
        if (!this.inHost[parent._sortingId]) {
          this.inHost[parent._sortingId] = []
        }

        this.inHost[parent._sortingId].push(host)
      },

      
    },
    {
      key: '_registerElement',
      value: function _registerElement(element, host) {
        if (!this.elements[host._sortingId]) {
          this.elements[host._sortingId] = []
        }

        this.elements[host._sortingId].push(element)
      },

      
      
      
    },
    {
      key: 'extractElements',
      value: function extractElements(elements) {
        return elements.filter(function (element) {
          var host = getShadowHost({ context: element })
          if (!host) {
            return true
          }

          this._registerHost(host)
          this._registerElement(element, host)
          return false
        }, this)
      },

      
      
    },
    {
      key: 'sort',
      value: function sort(elements) {
        var _elements = this._injectHosts(elements)
        _elements = this._replaceHosts(_elements)
        this._cleanup()
        return _elements
      },

      
      
    },
    {
      key: '_injectHosts',
      value: function _injectHosts(elements) {
        Object.keys(this.hosts).forEach(function (_sortingId) {
          var _list = this.elements[_sortingId]
          var _elements = this.inHost[_sortingId]
          var _context = this.hosts[_sortingId].shadowRoot
          this.elements[_sortingId] = this._merge(_list, _elements, _context)
        }, this)

        return this._merge(elements, this.inDocument, this.context)
      },
    },
    {
      key: '_merge',
      value: function _merge(list, elements, context) {
        var merged = mergeInDomOrder({
          list: list,
          elements: elements,
        })

        return this.sortElements(merged, context)
      },
    },
    {
      key: '_replaceHosts',
      value: function _replaceHosts(elements) {
        return mergeInDomOrder({
          list: elements,
          elements: this.inDocument,
          resolveElement: this._resolveHostElement.bind(this),
        })
      },
    },
    {
      key: '_resolveHostElement',
      value: function _resolveHostElement(host) {
        var merged = mergeInDomOrder({
          list: this.elements[host._sortingId],
          elements: this.inHost[host._sortingId],
          resolveElement: this._resolveHostElement.bind(this),
        })

        var _tabindex = tabindexValue(host)
        if (_tabindex !== null && _tabindex > -1) {
          return [host].concat(merged)
        }

        return merged
      },
    },
    {
      key: '_cleanup',
      value: function _cleanup() {
        
        Object.keys(this.hosts).forEach(function (key) {
          delete this.hosts[key]._sortingId
        }, this)
      },
    },
  ])

  return Shadows
})()

function sortShadowed(elements, context, sortElements) {
  var shadows = new Shadows(context, sortElements)
  var _elements = shadows.extractElements(elements)

  if (_elements.length === elements.length) {
    
    return sortElements(elements)
  }

  return shadows.sort(_elements)
}

function sortTabindex(elements) {
  
  
  
  
  

  
  
  
  
  
  

  
  

  var map = {}
  var indexes = []
  var normal = elements.filter(function (element) {
    
    var tabIndex = element.tabIndex
    if (tabIndex === undefined) {
      tabIndex = tabindexValue(element)
    }

    
    if (tabIndex <= 0 || tabIndex === null || tabIndex === undefined) {
      return true
    }

    if (!map[tabIndex]) {
      
      map[tabIndex] = []
      
      indexes.push(tabIndex)
    }

    
    map[tabIndex].push(element)
    
    return false
  })

  
  
  
  var _elements = indexes
    .sort()
    .map(function (tabIndex) {
      return map[tabIndex]
    })
    .reduceRight(function (previous, current) {
      return current.concat(previous)
    }, normal)

  return _elements
}

var supports$8 = void 0

function moveContextToBeginning(elements, context) {
  var pos = elements.indexOf(context)
  if (pos > 0) {
    var tmp = elements.splice(pos, 1)
    return tmp.concat(elements)
  }

  return elements
}

function sortElements(elements, _context) {
  if (supports$8.tabsequenceAreaAtImgPosition) {
    
    
    
    elements = sortArea(elements, _context)
  }

  elements = sortTabindex(elements)
  return elements
}

function queryTabsequence() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    context = _ref.context,
    includeContext = _ref.includeContext,
    includeOnlyTabbable = _ref.includeOnlyTabbable,
    strategy = _ref.strategy

  if (!supports$8) {
    supports$8 = _supports()
  }

  var _context = nodeArray(context)[0] || document.documentElement
  var elements = queryTabbable({
    context: _context,
    includeContext: includeContext,
    includeOnlyTabbable: includeOnlyTabbable,
    strategy: strategy,
  })

  if (document.body.createShadowRoot && platform.is.BLINK) {
    
    
    elements = sortShadowed(elements, _context, sortElements)
  } else {
    elements = sortElements(elements, _context)
  }

  if (includeContext) {
    
    
    elements = moveContextToBeginning(elements, _context)
  }

  return elements
}







var keycode = {
  
  tab: 9,

  
  left: 37,
  up: 38,
  right: 39,
  down: 40,
  pageUp: 33,
  'page-up': 33,
  pageDown: 34,
  'page-down': 34,
  end: 35,
  home: 36,

  
  enter: 13,
  escape: 27,
  space: 32,

  
  shift: 16,
  capsLock: 20,
  'caps-lock': 20,
  ctrl: 17,
  alt: 18,
  meta: 91,
  
  
  
  pause: 19,

  
  insert: 45,
  delete: 46,
  backspace: 8,

  
  _alias: {
    91: [92, 93, 224],
  },
}



for (var n = 1; n < 26; n++) {
  keycode['f' + n] = n + 111
}



for (var _n = 0; _n < 10; _n++) {
  var code = _n + 48
  var numCode = _n + 96
  keycode[_n] = code
  keycode['num-' + _n] = numCode
  keycode._alias[code] = [numCode]
}


for (var _n2 = 0; _n2 < 26; _n2++) {
  var _code = _n2 + 65
  var name$1 = String.fromCharCode(_code).toLowerCase()
  keycode[name$1] = _code
}

var modifier = {
  alt: 'altKey',
  ctrl: 'ctrlKey',
  meta: 'metaKey',
  shift: 'shiftKey',
}

var modifierSequence = Object.keys(modifier).map(function (name) {
  return modifier[name]
})

function createExpectedModifiers(ignoreModifiers) {
  var value = ignoreModifiers ? null : false
  return {
    altKey: value,
    ctrlKey: value,
    metaKey: value,
    shiftKey: value,
  }
}

function resolveModifiers(modifiers) {
  var ignoreModifiers = modifiers.indexOf('*') !== -1
  var expected = createExpectedModifiers(ignoreModifiers)

  modifiers.forEach(function (token) {
    if (token === '*') {
      
      return
    }

    
    var value = true
    var operator = token.slice(0, 1)
    if (operator === '?') {
      
      value = null
    } else if (operator === '!') {
      
      value = false
    }

    if (value !== true) {
      
      token = token.slice(1)
    }

    var propertyName = modifier[token]
    if (!propertyName) {
      throw new TypeError('Unknown modifier "' + token + '"')
    }

    expected[propertyName] = value
  })

  return expected
}

function resolveKey(key) {
  var code = keycode[key] || parseInt(key, 10)
  if (!code || typeof code !== 'number' || isNaN(code)) {
    throw new TypeError('Unknown key "' + key + '"')
  }

  return [code].concat(keycode._alias[code] || [])
}

function matchModifiers(expected, event) {
  
  return !modifierSequence.some(function (prop) {
    
    return (
      typeof expected[prop] === 'boolean' &&
      Boolean(event[prop]) !== expected[prop]
    )
  })
}

function keyBinding(text) {
  return text.split(/\s+/).map(function (_text) {
    var tokens = _text.split('+')
    var _modifiers = resolveModifiers(tokens.slice(0, -1))
    var _keyCodes = resolveKey(tokens.slice(-1))
    return {
      keyCodes: _keyCodes,
      modifiers: _modifiers,
      matchModifiers: matchModifiers.bind(null, _modifiers),
    }
  })
}







function getParentComparator() {
  var _ref =
      arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    parent = _ref.parent,
    element = _ref.element,
    includeSelf = _ref.includeSelf

  if (parent) {
    return function isChildOf(node) {
      return Boolean(
        (includeSelf && node === parent) ||
        parent.compareDocumentPosition(node) &
        Node.DOCUMENT_POSITION_CONTAINED_BY
      )
    }
  } else if (element) {
    return function isParentOf(node) {
      return Boolean(
        (includeSelf && element === node) ||
        node.compareDocumentPosition(element) &
        Node.DOCUMENT_POSITION_CONTAINED_BY
      )
    }
  }

  throw new TypeError(
    'util/compare-position#getParentComparator required either options.parent or options.element'
  )
}




function whenKey() {
  var map =
    arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {}

  var bindings = {}

  var context = nodeArray(map.context)[0] || document.documentElement
  delete map.context
  var filter = nodeArray(map.filter)
  delete map.filter

  var mapKeys = Object.keys(map)
  if (!mapKeys.length) {
    throw new TypeError('when/key requires at least one option key')
  }

  var registerBinding = function registerBinding(event) {
    event.keyCodes.forEach(function (code) {
      if (!bindings[code]) {
        bindings[code] = []
      }

      bindings[code].push(event)
    })
  }

  mapKeys.forEach(function (text) {
    if (typeof map[text] !== 'function') {
      throw new TypeError(
        'when/key requires option["' + text + '"] to be a function'
      )
    }

    var addCallback = function addCallback(event) {
      event.callback = map[text]
      return event
    }

    keyBinding(text).map(addCallback).forEach(registerBinding)
  })

  var handleKeyDown = function handleKeyDown(event) {
    if (event.defaultPrevented) {
      return
    }

    if (filter.length) {
      
      var isParentOfElement = getParentComparator({
        element: event.target,
        includeSelf: true,
      })
      if (filter.some(isParentOfElement)) {
        return
      }
    }

    var key = event.keyCode || event.which
    if (!bindings[key]) {
      return
    }

    bindings[key].forEach(function (_event) {
      if (!_event.matchModifiers(event)) {
        return
      }

      _event.callback.call(context, event, disengage)
    })
  }

  context.addEventListener('keydown', handleKeyDown, false)

  var disengage = function disengage() {
    context.removeEventListener('keydown', handleKeyDown, false)
  }

  return { disengage: disengage }
}

export default function ({ context } = {}) {
  if (!context) {
    context = document.documentElement
  }

  
  
  
  queryTabsequence()

  return whenKey({
    
    
    '?alt+?shift+tab': function altShiftTab(event) {
      
      event.preventDefault()

      var sequence = queryTabsequence({
        context: context,
      })

      var backward = event.shiftKey
      var first = sequence[0]
      var last = sequence[sequence.length - 1]

      
      var source = backward ? first : last
      var target = backward ? last : first
      if (isActiveElement(source)) {
        target.focus()
        return
      }

      
      var currentIndex = void 0
      var found = sequence.some(function (element, index) {
        if (!isActiveElement(element)) {
          return false
        }

        currentIndex = index
        return true
      })

      if (!found) {
        
        first.focus()
        return
      }

      
      var offset = backward ? -1 : 1
      sequence[currentIndex + offset].focus()
    },
  })
}
