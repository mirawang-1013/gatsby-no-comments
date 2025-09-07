import { test, expect } from "@playwright/test"

const id = {
  
  three: `three`,

  
  templateLiteral: `mutation-inline-script-template-literal`,
  dangerouslySet: `mutation-inline-script-dangerously-set`,
  scriptWithSrc: `mutation-script-with-src`,
}

test.describe(`off-main-thread scripts`, () => {
  test(`should load successfully when the page is visited directly`, async ({
    page,
  }) => {
    await page.goto(`/gatsby-script-off-main-thread/`)

    const partytownSnippet = page.locator(`[data-partytown]`)
    const scriptWithSrc = page.locator(`[id=${id.three}]`)
    const templateLiteral = page.locator(`[id=${id.templateLiteral}]`)
    const dangerouslySet = page.locator(`[id=${id.dangerouslySet}]`)

    
    const partytownSnippetText = await partytownSnippet.textContent()
    expect(partytownSnippetText).toMatch(/THREE/) 

    await expect(templateLiteral).toHaveText(`${id.templateLiteral}: success`) 
    await expect(dangerouslySet).toHaveText(`${id.dangerouslySet}: success`) 
    await expect(scriptWithSrc).toHaveAttribute(`type`, `text/partytown-x`) 
  })

  
  test.skip(`should load successfully when navigating via Gatsby Link to a page with off-main-thread scripts`, async ({
    page,
  }) => {
    await page.goto(`/`)
    await page.locator(`[data-testid=off-main-thread]`).click()

    const partytownSnippet = page.locator(`[data-partytown]`)
    const scriptWithSrc = page.locator(`[id=${id.three}]`)
    const templateLiteral = page.locator(`[id=${id.templateLiteral}]`)
    const dangerouslySet = page.locator(`[id=${id.dangerouslySet}]`)

    
    const partytownSnippetText = await partytownSnippet.textContent()
    expect(partytownSnippetText).toMatch(/THREE/) 

    await expect(templateLiteral).toHaveText(`${id.templateLiteral}: success`) 
    await expect(dangerouslySet).toHaveText(`${id.dangerouslySet}: success`) 
    await expect(scriptWithSrc).toHaveAttribute(`type`, `text/partytown-x`) 
  })

  
  test.skip(`should load successfully when navigating via Gatsby Link between pages with off-main-thread scripts`, async ({
    page,
  }) => {
    await page.goto(`/gatsby-script-off-main-thread/`)
    await page.locator(`[data-testid=off-main-thread-2]`).click()

    const partytownSnippet = page.locator(`[data-partytown]`)
    const templateLiteral = page.locator(`[id=${id.templateLiteral}-2]`)
    const dangerouslySet = page.locator(`[id=${id.dangerouslySet}-2]`)
    const scriptWithSrc = page.locator(`[id=${id.scriptWithSrc}]`)

    
    const partytownSnippetText = await partytownSnippet.textContent()
    expect(partytownSnippetText).toMatch(/some-other-forward/) 

    await expect(templateLiteral).toHaveText(`${id.templateLiteral}-2: success`) 
    await expect(dangerouslySet).toHaveText(`${id.dangerouslySet}-2: success`) 
    await expect(scriptWithSrc).toHaveText(`${id.scriptWithSrc}: success`) 
  })
})
