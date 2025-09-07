





module.exports = function compilerFlags(
  {
    types: t,
  },
  opts
) {
  if (!opts.flags) {
    throw new Error(`flags option needs to be set`)
  }
  if (!opts.availableFlags) {
    throw new Error(`availableFlags option needs to be set`)
  }

  return {
    name: `babel-transform-compiler-flags`,
    visitor: {
      
      Identifier(
        nodePath,
        state
      ) {
        const identifier =  (nodePath.node)
        const flags =  (state.opts).flags
        const availableFlags =  (state.opts).availableFlags

        if (
          identifier.name === `_CFLAGS_` &&
          t.isMemberExpression(nodePath.parent)
        ) {
          const parentNode =  (nodePath.parent)
          const cFlag =  (parentNode.property).name

          if (!availableFlags.includes(cFlag)) {
            throw new Error(
              `${cFlag} is not part of the available compiler flags.`
            )
          }

          nodePath.parentPath.replaceWith(
            t.stringLiteral(flags[cFlag] ? flags[cFlag] : ``)
          )
        }
      },
    },
  }
}
