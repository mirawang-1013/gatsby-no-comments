import React from "react"
import { graphql } from "gatsby"
import BlogPostChrome from "../../components/BlogPostChrome"
const d3 = require(`d3`)


export const frontmatter = {
  title: `Alternate Choropleth on d3v4`,
  written: `2017-05-30`,
  layoutType: `post`,
  path: `/choropleth-on-d3v4-alternate/`,
  category: `data science`,
  description: `Even more things about the choropleth. No, seriously.`,
}

class choroplethAltBase extends React.Component {
  componentDidMount() {
    this.d3Node = d3.select(`div#states`)
    let measurements = {
      width: this.d3Node._groups[0][0].clientWidth,
      height: this.d3Node._groups[0][0].clientHeight,
    }
    let space = graph.setup(this.d3Node, measurements)

    

    d3.queue()
      .defer(d3.json, stateDataURL)
      .defer(d3.csv, statisticsDataURL)
      .awaitAll(function (error, results) {
        let states = results[0].states
        let stats = results[1]
        let mergedData = mergeData(states, `abbrev`, stats, `Abbreviation`)
        graph.draw(space, mergedData, measurements)
      })
  }

  componentWillUnmount() {
    d3.select(`svg`).remove()
  }

  render() {
    let data = this.props.data.markdownRemark
    let html = data.html

    return (
      <BlogPostChrome
        {...{
          frontmatter: this.props.data.javascriptFrontmatter.frontmatter,
          site: this.props.data.site,
        }}
      >
        <div className="section">
          <div className="container">
            <div id="states" />
            <div id="tooltip" />
          </div>
        </div>
        <div className="section">
          <div className="container">
            <div dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        </div>
      </BlogPostChrome>
    )
  }
}

export default choroplethAltBase

let graph = {} 

const stateDataURL = `https://gist.githubusercontent.com/jbolda/52cd5926e9241d26489ec82fa2bddf37/raw/f409b82e51072ea23746325eff7aa85b7ef4ebbd/states.json`
const statisticsDataURL = `https://gist.githubusercontent.com/jbolda/52cd5926e9241d26489ec82fa2bddf37/raw/f409b82e51072ea23746325eff7aa85b7ef4ebbd/stats.csv`

graph.setup = (selection, measurements) => {
  
  
  
  

  let svg = selection
    .append(`svg`)
    .attr(`width`, measurements.width)
    .attr(`height`, measurements.width / 1.6)

  return svg
}

graph.draw = (svg, data, measurements) => {
  
  let color = d3
    .scaleQuantize()
    .range([
      `rgb(237,248,233)`,
      `rgb(186,228,179)`,
      `rgb(116,196,118)`,
      `rgb(49,163,84)`,
      `rgb(0,109,44)`,
    ])

  color.domain([
    d3.min(data, function (d) {
      return d.low
    }),
    d3.max(data, function (d) {
      return d.high
    }),
  ])

  let scaleFactor = measurements.width / 950

  let states = svg.selectAll(`path.states`).data(data)

  states
    .enter()
    .append(`path`)
    .attr(`class`, `state`)
    .attr(`id`, d => d.abbrev)
    .attr(`stroke`, `gray`)
    .attr(`d`, d => d.path)
    .attr(`transform`, `scale(` + scaleFactor + `)`)
    .style(`fill`, d => color(d.average))
    .on(`mouseover`, mouseOver)
    .on(`mouseout`, mouseOut)
}

let tooltipHtml = d =>
  `<h4>` +
  d.name +
  `</h4><table>` +
  `<tr><td>Low</td><td>` +
  d.low +
  `</td></tr>` +
  `<tr><td>High</td><td>` +
  d.high +
  `</td></tr>` +
  `<tr><td>Avg</td><td>` +
  d.average +
  `</td></tr>` +
  `</table>`

let mouseOver = d => {
  let tooltip = d3
    .select(`#tooltip`)
    .html(tooltipHtml(d))
    .style(`opacity`, 0.9)
    .style(`left`, d3.event.pageX + `px`)
    .style(`top`, d3.event.pageY - 28 + `px`)

  tooltip.transition().duration(200)
}

let mouseOut = () => {
  d3.select(`#tooltip`).transition().duration(500).style(`opacity`, 0)
}


function scale(scaleFactor, width, height) {
  return d3.geoTransform({
    point: function (x, y) {
      this.stream.point(
        (x - width / 2) * scaleFactor + width / 2,
        (y - height / 2) * scaleFactor + height / 2
      )
    },
  })
}

let mergeData = (d1, d1key, d2, d2key) => {
  let data = []
  d1.forEach(s1 => {
    d2.forEach(s2 => {
      if (s1[d1key] === s2[d2key]) {
        data.push(Object.assign({}, s1, s2))
      }
    })
  })

  return data
}







export const pageQuery = graphql`
  query choroplethOnD3v4Alt {
    markdownRemark(
      fields: {
        slug: { eq: "/2017-05-30-choropleth-on-d3v4-alternate/_choropleth/" }
      }
    ) {
      html
    }
    javascriptFrontmatter {
      ...JSBlogPost_frontmatter
    }
    site {
      ...site_sitemetadata
    }
  }
`
