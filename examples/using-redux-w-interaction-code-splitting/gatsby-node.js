exports.onCreateWebpackConfig = ({ actions }) => {
  
  actions.setWebpackConfig({
    resolve: {
      fallback: {
        stream: false,
        http: false,
      },
    },
  })
}
