require(`dotenv`).config({
  path: `.env.test`,
})

console.log(`Sourcing data from ` + process.env.WPGRAPHQL_URL)

const mediaItemTypeSettings = {
  excludeFieldNames: [`template`],
  localFile: {
    excludeByMimeTypes: ["video/mp4"],
    
    maxFileSizeBytes: 740690,
  },
}

const sharedTypeSettings = {
  Settings: {
    excludeFieldNames: [`generalSettingsEmail`],
  },
  GeneralSettings: {
    excludeFieldNames: [`email`],
  },
  WPGatsby: {
    exclude: true,
  },
  PostTypeSEO: {
    excludeFieldNames: [`twitterImage`],
  },
  BlockAttributesObject: {
    exclude: true,
  },
  BlockEditorPreview: {
    exclude: true,
  },
  Post: { excludeFieldNames: [`pinged`] },
  
  NodeWithEditorBlocks: {
    exclude: true,
  },
  NodeWithPageEditorBlocks: {
    exclude: true,
  },
  NodeWithPostEditorBlocks: {
    exclude: true,
  },
  NodeWithTranslationFilterTestEditorBlocks: {
    exclude: true,
  },
  NodeWithTypeLimit0TestEditorBlocks: {
    exclude: true,
  },
  NodeWithTypeLimitTestEditorBlocks: {
    exclude: true,
  },
  WithAcfAcfPageFields: {
    exclude: true,
  },
}

const debug = {
  graphql: {
    writeQueriesToDisk: true,
    onlyReportCriticalErrors: false,
    panicOnError: true,
  },
}



const wpPluginOptions = !process.env.DEFAULT_PLUGIN_OPTIONS
  ? {
      excludeFieldNames: [`commentCount`, `generalSettingsEmail`],
      debug,
      type: {
        ...sharedTypeSettings,
        MediaItem: mediaItemTypeSettings,
        TypeLimitTest: {
          limit: 1,
        },
        TypeLimit0Test: {
          limit: 0,
        },
        Comment: {
          excludeFieldNames: [`databaseId`],
        },
        Page: {
          excludeFieldNames: [`enclosure`],
          beforeChangeNode: `./src/before-change-page.js`,
        },
        DatabaseIdentifier: {
          exclude: true,
        },
        BlockEditorPreview: {
          
          exclude: true,
        },
        User: {
          excludeFieldNames: [
            `extraCapabilities`,
            `capKey`,
            `email`,
            `registeredDate`,
          ],
        },
        Commenter: {
          excludeFieldNames: [`databaseId`],
        },
        Post: {
          limit:
            process.env.NODE_ENV === `development`
              ? 
                50
              : 
                1000,
        },
        
        BlockEditorContentNode: { exclude: true },
      },
    }
  : {
      excludeFieldNames: [`generalSettingsEmail`],
      type: {
        ...sharedTypeSettings,
        MediaItem: mediaItemTypeSettings,
        
        BlockEditorContentNode: { exclude: true },
      },
      debug,
    }

module.exports = {
  plugins: [
    `gatsby-plugin-sharp`,
    `gatsby-transformer-sharp`,
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `images`,
        path: `${__dirname}/src/assets/images`,
      },
    },
    {
      resolve: `gatsby-source-wordpress`,
      options: {
        url: process.env.WPGRAPHQL_URL,
        schema: {
          requestConcurrency: 7,
        },
        debug,
        production: {
          hardCacheMediaFiles: true,
        },
        develop: {
          hardCacheMediaFiles: true,
        },
        auth: {
          htaccess: {
            username: process.env.HTACCESS_USERNAME,
            password: process.env.HTACCESS_PASSWORD,
          },
        },
        ...wpPluginOptions,
      },
    },
  ],
}
