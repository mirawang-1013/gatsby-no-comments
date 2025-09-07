const axios = require(`axios`)
const httpExceptionHandler = require(`./http-exception-handler`)


async function fetch({ site, verbose, typePrefix }) {
  

  let entities = []
  try {
    const res = await axios({
      method: `get`,
      url: `https://api.lever.co/v0/postings/${site}?mode=json`,
    })
    entities = res.data
  } catch (e) {
    httpExceptionHandler(e)
  }

  return entities
}
module.exports = fetch
