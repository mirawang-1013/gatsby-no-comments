import sharp from "./safe-sharp"
import fs from "fs-extra"
import path from "path"
import debug from "debug"
import { createContentDigest } from "gatsby-core-utils/create-content-digest"
import duotone from "./duotone"
import {
  healOptions,
  ITransformArgs,
  ISharpPluginOptions,
} from "./plugin-options"
import { SharpError } from "./sharp-error"

const log = debug(`gatsby:gatsby-plugin-sharp`)





sharp.simd(true)


sharp.concurrency(1)

interface ITransform {
  outputPath: string
  args: ITransformArgs
}

export const processFile = async (
  file: string,
  transforms: Array<ITransform>,
  options = {} as ISharpPluginOptions
): Promise<Array<ITransform>> => {
  let pipeline
  try {
    const inputBuffer = await fs.readFile(file)
    pipeline = sharp(inputBuffer, { failOn: options.failOn })

    
    if (!options.stripMetadata) {
      pipeline = pipeline.withMetadata()
    }
  } catch (err) {
    throw new SharpError(`Failed to load image ${file} into sharp.`, err)
  }

  return Promise.all(
    transforms.map(async transform => {
      try {
        const { outputPath, args } = transform
        log(`Start processing ${outputPath}`)
        await fs.ensureDir(path.dirname(outputPath))

        const transformArgs = healOptions(
          { defaultQuality: options.defaultQuality as number },
          args
        )

        let clonedPipeline = transforms.length > 1 ? pipeline.clone() : pipeline

        if (transformArgs.trim) {
          clonedPipeline = clonedPipeline.trim(transformArgs.trim)
        }

        if (!transformArgs.rotate) {
          clonedPipeline = clonedPipeline.rotate()
        }

        
        
        let roundedHeight = transformArgs.height
        if (roundedHeight) {
          roundedHeight = Math.round(roundedHeight)
        }

        let roundedWidth = transformArgs.width
        if (roundedWidth) {
          roundedWidth = Math.round(roundedWidth)
        }

        clonedPipeline
          .resize(roundedWidth, roundedHeight, {
            position: transformArgs.cropFocus,
            fit: transformArgs.fit,
            background: transformArgs.background,
          })
          .png({
            compressionLevel: transformArgs.pngCompressionLevel,
            adaptiveFiltering: false,
            quality: transformArgs.pngQuality || transformArgs.quality,
            force: transformArgs.toFormat === `png`,
          })
          .webp({
            quality: transformArgs.webpQuality || transformArgs.quality,
            force: transformArgs.toFormat === `webp`,
          })
          .tiff({
            quality: transformArgs.quality,
            force: transformArgs.toFormat === `tiff`,
          })
          .avif({
            quality: transformArgs.quality,
            force: transformArgs.toFormat === `avif`,
          })
          .jpeg({
            mozjpeg: options.useMozJpeg,
            quality: transformArgs.jpegQuality || transformArgs.quality,
            progressive: transformArgs.jpegProgressive,
            force: transformArgs.toFormat === `jpg`,
          })

        
        if (transformArgs.grayscale) {
          clonedPipeline = clonedPipeline.grayscale()
        }

        
        if (transformArgs.rotate && transformArgs.rotate !== 0) {
          clonedPipeline = clonedPipeline.rotate(transformArgs.rotate)
        }

        
        if (transformArgs.duotone) {
          clonedPipeline = await duotone(
            transformArgs.duotone,
            transformArgs.toFormat,
            clonedPipeline
          )
        }

        try {
          const buffer = await clonedPipeline.toBuffer()
          await fs.writeFile(outputPath, buffer)
        } catch (err) {
          throw new Error(
            `Failed to write ${file} into ${outputPath}. (${err.message})`
          )
        }
      } catch (err) {
        if (err instanceof SharpError) {
          
          throw err
        }

        throw new SharpError(`Processing ${file} failed`, err)
      }

      return transform
    })
  )
}

export const createArgsDigest = (args: unknown): string => {
  const argsDigest = createContentDigest(args)

  return argsDigest.slice(-5)
}
