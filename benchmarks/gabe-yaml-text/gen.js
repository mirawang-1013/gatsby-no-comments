const fs = require("fs-extra")
const faker = require(`faker`)

const N = parseInt(process.env.N, 10) || 100

function createArticle(n, sentence, slug) {
  const desc = faker.lorem.sentence()

  return {
    articleNumber: String(n),
    title: sentence,
    description: desc,
    slug,
    date: faker.date.recent(1000).toISOString().slice(0, 10),
    html: [faker.lorem.paragraphs(), faker.lorem.paragraphs()],
  }
}

;(async function () {
  console.log("Start of gen")

  console.log("Now generating " + N + " articles")
  let comma = ""
  await fs.writeFile("gendata.yaml", "") 
  for (let i = 0; i < N; ++i) {
    const sentence = faker.lorem.sentence()
    const slug = faker.helpers.slugify(sentence).toLowerCase()
    const page = createArticle(i, sentence, slug)

    

    await fs.appendFile(
      "gendata.yaml",
      "- data:\n" +
        
        Object.keys(page)
          .map(key => {
            const v = page[key]
            if (Array.isArray(v)) {
              
              return '  ' + key + ':\n' +
                v.map(
                  v =>
                    '    - "' + v.replace(/(["\\])/g, "\\$1") + '"'
                )
                .join("\n")
            }
            return "  " + key + ': "' + v.replace(/(["\\])/g, "\\$1") + '"'
          })
          .join("\n") +
        "\n"
    )

    comma = "," 
  }
  console.log("Finished generating " + N + " articles")

  console.log("End of gen")
})()
