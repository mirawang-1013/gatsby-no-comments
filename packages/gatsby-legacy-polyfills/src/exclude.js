const {
  targets: listOfPolyfillsByTarget, 
} = require(`core-js-compat`)({
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  targets: `IE 11, chrome > 63, safari <= 12.1`,
  filter: /^(es)\./,
})

const listOfLegacyPolyfills = []
Object.keys(listOfPolyfillsByTarget).forEach(polyfill => {
  const targets = listOfPolyfillsByTarget[polyfill]
  
  if (!targets.chrome) {
    listOfLegacyPolyfills.push(polyfill)
  }
})

module.exports = {
  
  LEGACY_POLYFILLS: [
    `features/array/copy-within`,
    `features/array/fill`,
    `features/array/find`,
    `features/array/find-index`,
    `features/array/flat-map`,
    `features/array/flat`,
    `features/array/from`,
    `features/array/includes`,
    `features/array/iterator`,
    `features/array/of`,
    `features/function/has-instance`,
    `features/function/name`,
    `features/map`,
    `features/set`,
    `features/weak-map`,
    `features/weak-set`,
    `features/number/constructor`,
    `features/number/epsilon`,
    `features/number/is-finite`,
    `features/number/is-integer`,
    `features/number/is-nan`,
    `features/number/is-safe-integer`,
    `features/number/max-safe-integer`,
    `features/number/min-safe-integer`,
    `features/object/entries`,
    `features/object/get-own-property-descriptors`,
    `features/object/is`,
    `features/object/keys`,
    `features/object/values`,
    `features/string/code-point-at`,
    `features/string/ends-with`,
    `features/string/from-code-point`,
    `features/string/includes`,
    `features/string/iterator`,
    `features/string/pad-start`,
    `features/string/pad-end`,
    `features/string/raw`,
    `features/string/repeat`,
    `features/string/starts-with`,
    `features/string/trim-start`,
    `features/string/trim-end`,
    `features/reflect`,
    `features/regexp`,
    `features/symbol`,
    `features/promise`,
    `features/dom-collections`,
  ],
  
  CORE_JS_POLYFILL_EXCLUDE_LIST: [
    ...listOfLegacyPolyfills,
    `es.object.assign`,

    
    
    `es.array.iterator`,
    `es.promise`,
    `es.symbol.description`,
    `web.*`,

    
    `es.array.reduce`,
    `es.array.reduce-right`,
  ],
}
