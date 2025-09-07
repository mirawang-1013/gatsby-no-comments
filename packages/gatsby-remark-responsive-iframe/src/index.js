const visit = require(`unist-util-visit`)
const cheerio = require(`cheerio`)
const { oneLine } = require(`common-tags`)
const _ = require(`lodash`)

const needsSemicolon = str => !str.endsWith(`;`)


const convert = n =>
  typeof n === `string` && n.trim().endsWith(`%`) ? NaN : parseInt(n, 10)


const isValidDimensions = (...args) => args.every(n => _.isFinite(n))

module.exports = async ({ markdownAST }, pluginOptions = {}) => {
  const defaults = {
    wrapperStyle: ``,
  }
  const options = _.defaults({}, pluginOptions, defaults)
  visit(markdownAST, [`html`, `jsx`], node => {
    const $ = cheerio.load(node.value)
    const iframe = $(`iframe, object`)
    if (iframe.length === 0) {
      return
    }

    const width = convert(iframe.attr(`width`))
    const height = convert(iframe.attr(`height`))
    if (!isValidDimensions(width, height)) {
      return
    }

    let fullStyle = $(`iframe`).attr(`style`) || `` 
    
    

    if (fullStyle.length > 0 && needsSemicolon(fullStyle)) {
      fullStyle = `${fullStyle};`
    }

    $(`iframe, object`)
      .attr(
        `style`,
        `${fullStyle}
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      `
      )
      .attr(`width`, null)
      .attr(`height`, null)

    const newIframe = $(`body`).html() 

    

    const rawHTML = oneLine`
      <div
        class="gatsby-resp-iframe-wrapper"
        style="padding-bottom: ${
          (height / width) * 100
        }%; position: relative; height: 0; overflow: hidden;
        ${options.wrapperStyle}"
      >
        ${newIframe}
      </div>
    `

    node.type = `html`
    node.value = rawHTML
  })

  return markdownAST
}
