import { NodePath, PluginObj, Visitor } from "@babel/core"
import * as BabelTypes from "@babel/types"
import { Program } from "@babel/types"


const isHook = /^use[A-Z]/


const isBuiltInHook =
  /^use(Callback|Context|DebugValue|Effect|ImperativeHandle|LayoutEffect|Memo|Reducer|Ref|State)$/

interface IState {
  opts?: {
    onlyBuiltIns?: boolean
    lib?: boolean
  }
}

export default function ({
  types: t,
}: {
  types: typeof BabelTypes
}): PluginObj<Program> {
  const visitor: Visitor = {
    CallExpression(path, state: IState): void {
      const onlyBuiltIns = state.opts?.onlyBuiltIns || false

      
      const libs =
        state.opts?.lib === true ? [`react`, `preact/hooks`] : [state.opts!.lib]

      
      if (!t.isVariableDeclarator(path.parent)) return

      
      if (!t.isArrayPattern(path.parent.id)) return

      
      const hookName = (path.node.callee as BabelTypes.Identifier).name

      if (libs) {
        const binding = path.scope.getBinding(hookName)
        
        if (!binding || binding.kind !== `module`) return

        const specifier = (binding.path.parent as BabelTypes.ImportDeclaration)
          .source.value
        
        if (!libs.some(lib => lib === specifier)) return
      }

      
      if (!(onlyBuiltIns ? isBuiltInHook : isHook).test(hookName)) return

      path.parent.id = t.objectPattern(
        path.parent.id.elements.reduce(
          (acc: Array<BabelTypes.ObjectProperty>, element, i) => {
            if (element) {
              acc.push(
                t.objectProperty(
                  t.numericLiteral(i),
                  element as BabelTypes.Identifier
                )
              )
            }
            return acc
          },
          []
        )
      )
    },
  }

  return {
    name: `optimize-hook-destructuring`,
    visitor: {
      
      Program<Program>(path: NodePath<Program>, state: any): void {
        path.traverse(visitor, state)
      },
    },
  }
}
