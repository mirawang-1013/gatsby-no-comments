const isShortcode = declaration =>
  declaration.init?.callee?.name === `makeShortcode`
const isShortcodeFunction = declaration =>
  declaration.id.name === `makeShortcode`
const isMDXLayout = element => element.name && element.name.name === `MDXLayout`
const isMDXContent = declaration => declaration.id.name === `MDXContent`
const isLayoutProps = declaration => declaration.id.name === `layoutProps`
const isMDXContentStaticProperty = node => {
  if (node.object.name !== `MDXContent`) {
    return false
  }

  return node.property.name === `isMDXComponent`
}

const shouldRemoveDeclaration = declaration =>
  isShortcode(declaration) ||
  isShortcodeFunction(declaration) ||
  isMDXLayout(declaration) ||
  isLayoutProps(declaration)

export default function babelPluginRemoveShortcodes(api) {
  const { types: t } = api

  return {
    visitor: {
      
      VariableDeclaration(path) {
        const declaration = path.node.declarations[0]
        if (!declaration) {
          return
        }

        if (shouldRemoveDeclaration(declaration)) {
          path.remove()
        }
      },

      
      
      
      FunctionDeclaration(path) {
        if (!isMDXContent(path.node)) {
          return
        }

        
        
        
        
        
      },

      
      JSXElement(path) {
        const { openingElement, closingElement } = path.node

        if (isMDXLayout(openingElement)) {
          openingElement.name = t.JSXIdentifier(`doc`)
          openingElement.attributes = []
          closingElement.name = t.JSXIdentifier(`doc`)
        }
      },

      
      
      MemberExpression(path) {
        if (isMDXContentStaticProperty(path.node)) {
          path.parentPath.remove()
        }
      },
    },
  }
}
