import path from "path"
import ShadowingPlugin from "../"


const xplatPath = uri => uri.split(`/`).join(path.sep)
describe(`Component Shadowing`, () => {
  it.each([
    [
      
      `/some/place/a-theme/src/components/a-component`,
      {
        themeDir: `/some/place/a-theme`,
        themeName: `a-theme`,
      },
      `/components/a-component`,
    ],
    [
      
      
      `/some/place/theme-b/src/a-theme/components/a-component`,
      {
        themeDir: `/some/place/theme-b`,
        themeName: `theme-b`,
      },
      `/a-theme/components/a-component`,
    ],
  ])(
    `gets matching themes`,
    (componentFullPath, { themeDir, themeName }, component) => {
      const plugin = new ShadowingPlugin({
        themes: [
          `a-theme`,
          `theme-b`,
          `gatsby-theme-c`,
          `@orgname/theme-d`,
        ].map(name => {
          return {
            themeName: name,
            themeDir: xplatPath(`/some/place/${name}`),
          }
        }),
        extensions: [],
      })
      expect(plugin.getThemeAndComponent(xplatPath(componentFullPath))).toEqual(
        [
          {
            themeDir: xplatPath(themeDir),
            themeName,
          },
          xplatPath(component),
        ]
      )
    }
  )

  it.each([
    [
      {
        
        issuerPath: `/some/node_modules/theme-b/src/a-theme/components/a-component`,
        
        requestPath: `/some/node_modules/a-theme/src/components/a-component`,
        userSiteDir: `/some`,
      },
      true,
    ],
    [
      {
        
        issuerPath: `/some/node_modules/theme-b/src/a-theme/components/a-component`,
        
        
        requestPath: `/some/node_modules/theme-b/src/components/a-component`,
        userSiteDir: `/some`,
      },
      false,
    ],
    [
      {
        
        issuerPath: `/some/src/theme-b/components/a-component`,
        
        requestPath: `/some/node_modules/theme-b/src/components/a-component`,
        userSiteDir: `/some`,
      },
      true,
    ],
    [
      {
        
        issuerPath: `/some/src/@orgname/theme-d/components/a-component`,
        
        requestPath: `/some/node_modules/@orgname/theme-d/src/components/a-component`,
        userSiteDir: `/some`,
      },
      true,
    ],
  ])(
    `can determine if the request path is in the shadow chain for the issuer`,
    ({ issuerPath, requestPath, userSiteDir }, result) => {
      const plugin = new ShadowingPlugin({
        themes: [
          `a-theme`,
          `theme-b`,
          `gatsby-theme-c`,
          `@orgname/theme-d`,
        ].map(name => {
          return {
            themeName: name,
            themeDir: xplatPath(`/some/node_modules/${name}`),
          }
        }),
      })
      const [theme, component] = plugin.getThemeAndComponent(
        xplatPath(requestPath)
      )
      expect(
        plugin.requestPathIsIssuerShadowPath({
          
          issuerPath: xplatPath(issuerPath),
          
          theme,
          component,
          userSiteDir: xplatPath(userSiteDir),
        })
      ).toEqual(result)
    }
  )
})
