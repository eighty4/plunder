import type { Locator, Page } from 'playwright'
import { rewriteHref } from '../url.ts'

export interface FindCssResult {
    url: string
    css: Array<FoundCss>
}

export type CssSourceLocation =
    | {
          external: false
          pageUrl: string
          selector: string
      }
    | {
          external: true
          url: string
      }

export type FoundCss = {
    code: Uint8Array
    location: CssSourceLocation
}

export async function findAllCss(
    page: Page,
    baseHref: string | null,
): Promise<FindCssResult> {
    return {
        url: page.url(),
        css: (
            await Promise.all([
                locateLinkedCss(page, baseHref),
                locateInlineCss(page),
            ])
        ).flatMap(cc => cc),
    }
}

async function locateLinkedCss(
    page: Page,
    baseHref: string | null,
): Promise<Array<FoundCss>> {
    const linkLocators = await page.locator('link').all()
    const linkedStylesheetsHrefs = (
        await Promise.all(linkLocators.map(resolveCssHref))
    ).filter(href => href !== null)
    if (!linkedStylesheetsHrefs.length) {
        return []
    } else {
        const pageUrl = new URL(page.url())
        const uris = linkedStylesheetsHrefs.map(href =>
            rewriteHref(href, pageUrl, baseHref),
        )
        return await Promise.all(
            uris.map(async cssUrl => {
                return {
                    code: await fetch(cssUrl).then(r => r.bytes()),
                    location: {
                        external: true,
                        url: cssUrl,
                    },
                }
            }),
        )
    }
}

async function locateInlineCss(page: Page): Promise<Array<FoundCss>> {
    const styleLocators = await page.locator('style').all()
    const css = await Promise.all(
        styleLocators.map(
            async styleLocator =>
                await styleLocator.innerText().then(Buffer.from),
        ),
    )
    return css.map((code, i) => ({
        code,
        location: {
            external: false,
            pageUrl: page.url(),
            // is nth-of-type 1 indexed?
            selector: `style:nth-of-type(${i})`,
        },
    }))
}

async function resolveCssHref(link: Locator): Promise<string | null> {
    const linkRelAttr = await link.getAttribute('rel')
    if (linkRelAttr === 'stylesheet') {
        return await link.getAttribute('href')
    } else {
        return null
    }
}
