import { createContentDigest } from "gatsby-core-utils"



export default async function createDigest(_, res) {
  const digest = createContentDigest(`hello world`)
  console.info(`Cool, we made a digest we won't actually use: ${digest}`)
  res.send(`hello world`) 
}
