import {
  breakpointsArray as breakpoints,
  colors as colorsTokens,
  borders,
  fonts,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
  mediaQueries,
  space,
  radii,
  transition,
  shadows,
} from "./index"







const c = {
  ...colorsTokens,
  
  
  
  text: colorsTokens.grey[80], 
  
  background: colorsTokens.white,
  
  primary: colorsTokens.gatsby,
  
  secondary: colorsTokens.purple[40],
  
  accent: colorsTokens.orange[60],
  
  muted: colorsTokens.grey[5],
  

  
  
  
  
  heading: colorsTokens.text.header, 
  textMuted: colorsTokens.text.secondary, 
}

export const theme = {
  borders,
  breakpoints,
  colors: c,
  fonts,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
  mediaQueries,
  radii,
  shadows,
  space,
  transition,
}

export {
  c as colors,
  borders,
  breakpoints,
  fonts,
  fontSizes,
  fontWeights,
  letterSpacings,
  lineHeights,
  mediaQueries,
  radii,
  shadows,
  space,
  transition,
}
