export async function setSiteMetadata(
  root: string,
  name: string,
  value: string
): Promise<void> {
  try {
    const coreUtilsPath = require.resolve(`gatsby-core-utils`, {
      paths: [root],
    })
    const { addFieldToMinimalSiteMetadata } = require(coreUtilsPath)
    await addFieldToMinimalSiteMetadata({ root }, { name, value })
  } catch (e) {
    
  }
}
