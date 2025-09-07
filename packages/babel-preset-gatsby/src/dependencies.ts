


import * as path from "path"
import { loadCachedConfig } from "./index"
import { CORE_JS_POLYFILL_EXCLUDE_LIST as polyfillsToExclude } from "gatsby-legacy-polyfills/dist/exclude"

interface IPresetOptions {
  stage?: "build-javascript" | "build-html" | "develop" | "develop-html"
}





export default (_?: unknown, options: IPresetOptions = {}) => {
  const absoluteRuntimePath = path.dirname(
    require.resolve(`@babel/runtime/package.json`)
  )

  const stage = options.stage || `test`
  const pluginBabelConfig = loadCachedConfig()
  const targets = pluginBabelConfig.browserslist

  return {
    
    
    
    
    sourceType: `unambiguous`,
    presets: [
      [
        
        require.resolve(`@babel/preset-env`),
        {
          
          
          useBuiltIns: `usage`,
          corejs: 3,
          modules: false,
          
          targets,
          exclude: [
            
            `transform-typeof-symbol`,
            ...polyfillsToExclude,
          ],
        },
      ],
    ],
    plugins: [
      
      
      [
        require.resolve(`@babel/plugin-transform-runtime`),
        {
          corejs: false,
          helpers: true,
          regenerator: true,
          
          
          
          useESModules: true,
          
          
          
          absoluteRuntime: absoluteRuntimePath,
        },
      ],
      
      require.resolve(`@babel/plugin-syntax-dynamic-import`),
      stage === `build-javascript` && [
        
        require.resolve(`babel-plugin-transform-react-remove-prop-types`),
        {
          removeImport: true,
        },
      ],
    ].filter(Boolean),
  }
}
