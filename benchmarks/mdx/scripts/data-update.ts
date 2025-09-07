import faker from "faker"
import frontMatter from "front-matter"
import fs from "fs-extra"
import glob from "glob"
import fetch from "node-fetch"

interface IArticleAttributes {
  articleNumber: Number
  title: String
  image: String
}

;(async () => {
  
  const [articleFilePath] = glob.sync(`./src/articles/**/*.mdx`)
  const articleFileContents = await fs.readFile(articleFilePath, `utf8`)

  
  const { attributes }: { attributes: IArticleAttributes } = frontMatter(
    articleFileContents
  )

  
  const title = faker.random.words(Math.floor(Math.random() * 5) + 3)

  
  const updatedArticleFile = articleFileContents.replace(
    attributes.title,
    title
  )

  
  await fs.writeFile(articleFilePath, updatedArticleFile, `utf8`)

  console.log(`updated ${articleFilePath} with a new title`)

  
  if (
    process.env.BENCHMARK_MDX_UPDATE_WEBHOOKS &&
    typeof process.env.BENCHMARK_MDX_UPDATE_WEBHOOKS === `string`
  ) {
    const webhooks = process.env.BENCHMARK_MDX_UPDATE_WEBHOOKS.split(`,`)

    for (const webhook of webhooks) {
      await fetch(webhook, { method: `POST` })
      console.log(`Sent a post request to ${webhook}`)
    }
  }
})()
