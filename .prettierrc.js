module.exports = {
  arrowParens: "avoid",
  semi: false,
  overrides: [
    {
      
      
      
      
      files: ["**/api-node-helpers-docs.js"],
      options: {
        semi: true,
      },
    },
    {
      files: "docs/**/*.md",
      options: {
        parser: "mdx",
      },
    },
  ],
}
