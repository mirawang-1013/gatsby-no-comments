"use strict"



exports.createPages = ({ actions, graphql }) => {
  
  
  
  const { createRedirect } = actions

  
  
  
  
  const page2Path = `/page-2/`
  
  const homePath = `/`

  
  
  createRedirect({
    fromPath: `/page2`,
    isPermanent: true,
    redirectInBrowser: true,
    toPath: `/page-2`,
  })

  
  
  
  
  
  
  
  
  
  
  
  createRedirect({
    fromPath: `/page2/`,
    isPermanent: true,
    redirectInBrowser: true,
    toPath: page2Path,
  })

  
  
  let redirectBatch1 = [
    { f: `/orange`, t: `/` },
    
    { f: `/grape`, t: homePath },
    { f: `/blue`, t: page2Path },
    
    { f: `/randirect`, t: `` },
  ]

  
  
  for (var { f: f, t: t } of redirectBatch1) {
    
    
    if (t === ``) {
      t = page2Path
    }
    createRedirect({
      fromPath: f,
      redirectInBrowser: true,
      toPath: t,
    })
    
    
    
  }

  
  
  
  
  
  let redirectBatch2 = [
    { f: `/juice`, t: `/` },
    { f: `/soda`, t: `/` },
    { f: `/donut`, t: page2Path },
    { f: `/randorect`, t: `` },
  ]

  redirectBatch2.forEach(({ f, t }) => {
    if (t === ``) {
      t = page2Path
    }
    createRedirect({
      fromPath: f,
      redirectInBrowser: true,
      toPath: t,
    })
    
    
  })
}
