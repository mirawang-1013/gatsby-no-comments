const GATSBY_HIGHLIGHT_LINE_CLASS = /gatsby-highlight-code-line/g

module.exports = (code = []) => {
  
  const generateSpans = numberOfLines => {
    let spans = ``
    for (let i = 0; i < numberOfLines; i++) {
      spans += `<span></span>`
    }
    return spans
  }

  const numberOfLines =
    code.length === 0
      ? 0
      : code.split(`\n`).length +
        (code.match(GATSBY_HIGHLIGHT_LINE_CLASS) || []).length

  
  
  
  const lineNumbersWrapper =
    `<span aria-hidden="true" class="line-numbers-rows" style="white-space: normal; width: auto; left: 0;">` +
    `${generateSpans(numberOfLines)}` +
    `</span>`
  return lineNumbersWrapper
}
