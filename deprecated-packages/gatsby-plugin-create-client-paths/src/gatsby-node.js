
const validatePrefixEntry = prefix => {
  if (!prefix.match(/^\
    throw Error(
      `Plugin "gatsby-plugin-client-only-paths" found invalid prefix pattern: ${prefix}`
    )
  }
}

exports.onCreatePage = ({ page, actions }, { prefixes }) => {
  const { createPage } = actions
  const re = {}
  prefixes.forEach(validatePrefixEntry)

  
  if (page.matchPath || page.path.match(/dev-404-page/)) {
    return
  }

  prefixes.forEach(prefix => {
    if (!re[prefix]) {
      
      const trimmedPrefix = prefix.replace(/\*$/, ``)
      re[prefix] = new RegExp(`^${trimmedPrefix}`)
    }

    
    const path = page.path.match(/\/$/) ? page.path : `${page.path}/`

    if (path.match(re[prefix])) {
      page.matchPath = prefix.replace(/\*$/, `*`)
      createPage(page)
    }
  })
}
