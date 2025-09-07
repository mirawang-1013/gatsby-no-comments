import deepmerge from "deepmerge"
import type { NodePluginArgs, PluginOptions } from "gatsby"
import type { ProcessorOptions } from "@mdx-js/mdx"
import type { IMdxMetadata } from "./types"
import { enhanceMdxOptions, IMdxPluginOptions } from "./plugin-options"
import { ERROR_CODES } from "./error-utils"
import { cachedImport, createFileToMdxCacheKey } from "./cache-helpers"





export async function compileMDX(
  { absolutePath, source }: { absolutePath: string; source: string | Buffer },
  options: ProcessorOptions,
  cache: NodePluginArgs["cache"],
  reporter: NodePluginArgs["reporter"]
): Promise<{ processedMDX: string; metadata: IMdxMetadata } | null> {
  try {
    const { createProcessor } = await cachedImport<
      typeof import("@mdx-js/mdx")
    >(`@mdx-js/mdx`)
    const { VFile } = await cachedImport<typeof import("vfile")>(`vfile`)

    const processor = createProcessor(options)

    
    processor.data(
      `mdxNodeId`,
      await cache.get(createFileToMdxCacheKey(absolutePath))
    )
    processor.data(`mdxMetadata`, {})

    const result = await processor.process(
      
      new VFile({ value: source, path: absolutePath })
    )

    
    const clonedMetadata = Object.assign(
      {},
      processor.data(`mdxMetadata`) as IMdxMetadata
    )
    const processedMDX = result.toString()

    return { processedMDX, metadata: clonedMetadata }
  } catch (error) {
    reporter.panicOnBuild({
      id: ERROR_CODES.MdxCompilation,
      context: {
        absolutePath,
        errorMeta: error,
      },
    })
    return null
  }
}


export const compileMDXWithCustomOptions = async (
  { absolutePath, source }: { absolutePath: string; source: string | Buffer },
  {
    pluginOptions,
    customOptions,
    getNode,
    getNodesByType,
    pathPrefix,
    reporter,
    cache,
    store,
  }: {
    pluginOptions: PluginOptions
    customOptions: Partial<IMdxPluginOptions>
    getNode: NodePluginArgs["getNode"]
    getNodesByType: NodePluginArgs["getNodesByType"]
    pathPrefix: string
    reporter: NodePluginArgs["reporter"]
    cache: NodePluginArgs["cache"]
    store: NodePluginArgs["store"]
  }
): Promise<{
  processedMDX: string
  metadata: IMdxMetadata
} | null> => {
  const customPluginOptions = deepmerge(
    Object.assign({}, pluginOptions),
    customOptions
  )

  
  const mdxOptions = await enhanceMdxOptions(customPluginOptions, {
    getNode,
    getNodesByType,
    pathPrefix,
    reporter,
    cache,
    store,
  })

  
  return compileMDX(
    {
      source: source,
      absolutePath: absolutePath,
    },
    mdxOptions,
    cache,
    reporter
  )
}
