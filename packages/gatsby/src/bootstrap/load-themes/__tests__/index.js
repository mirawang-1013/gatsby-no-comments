const { loadThemes } = require(`..`)
const path = require(`path`)

describe(`loadThemes`, () => {
  test(`resolves themes and plugins from location of gatsby-config`, async () => {
    

    const configFilePath = require.resolve(
      `./fixtures/resolve-from-config-location/gatsby-config`
    )
    const config = require(configFilePath)

    const {
      config: { plugins },
      themes,
    } = await loadThemes(config, {
      useLegacyThemes: false,
      configFilePath,
      rootDir: path.dirname(configFilePath),
    })

    

    expect(plugins.length).toEqual(3)

    
    expect(plugins).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          resolve: `gatsby-theme-child`,
        }),
        expect.objectContaining({
          resolve: `gatsby-theme-parent`,
        }),
        expect.objectContaining({
          resolve: `gatsby-plugin-added-by-parent-theme`,
        }),
      ])
    )

    expect(themes.length).toEqual(3)

    expect(themes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          themeName: `gatsby-theme-child`,
          
          themeDir: path.dirname(
            require.resolve(
              `./fixtures/resolve-from-config-location/node_modules/gatsby-theme-child`
            )
          ),
        }),
        expect.objectContaining({
          themeName: `gatsby-theme-parent`,
          
          themeDir: path.dirname(
            require.resolve(
              `./fixtures/resolve-from-config-location/node_modules/gatsby-theme-child/node_modules/gatsby-theme-parent`
            )
          ),
        }),

        expect.objectContaining({
          themeName: `gatsby-plugin-added-by-parent-theme`,
          
          themeDir: path.dirname(
            require.resolve(
              `./fixtures/resolve-from-config-location/node_modules/gatsby-theme-child/node_modules/gatsby-theme-parent/node_modules/gatsby-plugin-added-by-parent-theme`
            )
          ),
        }),
      ])
    )
  })
})
