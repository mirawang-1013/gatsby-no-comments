const {
  setActions,
  
  
  _unstable_createJob,
  _lazyJobsEnabled,
} = require(`./index`)
const { pathExists } = require(`fs-extra`)
const { slash } = require(`gatsby-core-utils/path`)

const { setPluginOptions } = require(`./plugin-options`)
const path = require(`path`)

function removeCachedValue(cache, key) {
  if (cache?.del) {
    
    return cache.del(key)
  } else if (cache?.cache?.del) {
    
    return cache.cache.del(key)
  }
  return Promise.reject(
    new Error(`Cache instance doesn't expose ".del" function`)
  )
}

exports.onCreateDevServer = async ({ app, cache, reporter }) => {
  if (!_lazyJobsEnabled()) {
    return
  }

  app.use(async (req, res, next) => {
    const decodedURI = decodeURIComponent(req.path)
    const pathOnDisk = path.resolve(path.join(`./public/`, decodedURI))

    const jobContentDigest = await cache.get(decodedURI)
    const cacheResult = jobContentDigest
      ? await cache.get(jobContentDigest)
      : null

    if (!cacheResult) {
      
      
      
      
      
      return next()
    }

    
    
    
    
    const { matchingJob, jobWithRemainingOperations } =
      splitOperationsByRequestedFile(cacheResult, pathOnDisk)

    await _unstable_createJob(matchingJob, { reporter })
    await removeCachedValue(cache, decodedURI)

    if (jobWithRemainingOperations.args.operations.length > 0) {
      
      await cache.set(jobContentDigest, jobWithRemainingOperations)
    } else {
      
      await removeCachedValue(cache, jobContentDigest)
    }

    
    
    
    return res.sendFile(pathOnDisk)
  })
}





function splitOperationsByRequestedFile(job, requestedPathOnDisk) {
  const matchingJob = {
    ...job,
    args: { ...job.args, operations: [] },
  }
  const jobWithRemainingOperations = {
    ...job,
    args: { ...job.args, operations: [] },
  }

  job.args.operations.forEach(op => {
    const operationPath = path.resolve(path.join(job.outputDir, op.outputPath))
    if (operationPath === requestedPathOnDisk) {
      matchingJob.args.operations.push(op)
    } else {
      jobWithRemainingOperations.args.operations.push(op)
    }
  })
  if (matchingJob.args.operations.length === 0) {
    throw new Error(
      `Could not find matching operation for ${requestedPathOnDisk}`
    )
  }
  return { matchingJob, jobWithRemainingOperations }
}



exports.onPostBootstrap = async ({ reporter, cache, store }) => {
  if (process.env.gatsby_executing_command !== `develop`) {
    
    
    for (const [contentDigest] of store.getState().jobsV2.complete) {
      const job = await cache.get(contentDigest)

      if (job) {
        
        _unstable_createJob(job, { reporter })
      }
    }
  }
}


exports.onPluginInit = async ({ actions }, pluginOptions) => {
  setActions(actions)
  setPluginOptions(pluginOptions)
}

exports.onPreBootstrap = async ({ actions, emitter, cache }, pluginOptions) => {
  setActions(actions)
  setPluginOptions(pluginOptions)

  
  
  
  
  
  
  

  if (emitter) {
    
    
    
    
    
    const imageCountInJobsMap = new Map()

    emitter.on(`CREATE_JOB_V2`, action => {
      if (action.plugin.name === `gatsby-plugin-sharp`) {
        if (action.payload.job.args.isLazy) {
          
          const job = {
            name: action.payload.job.name,
            inputPaths: action.payload.job.inputPaths.map(input => input.path),
            outputDir: action.payload.job.outputDir,
            args: {
              ...action.payload.job.args,
              isLazy: false,
            },
          }
          cache.set(action.payload.job.contentDigest, job)

          action.payload.job.args.operations.forEach(op => {
            const cacheKey = slash(
              path.relative(
                path.join(process.cwd(), `public`),
                path.join(action.payload.job.outputDir, op.outputPath)
              )
            )

            cache.set(`/${cacheKey}`, action.payload.job.contentDigest)
          })

          return
        }

        const job = action.payload.job
        const imageCount = job.args.operations.length
        imageCountInJobsMap.set(job.contentDigest, imageCount)
      }
    })

    emitter.on(`END_JOB_V2`, action => {
      if (action.plugin.name === `gatsby-plugin-sharp`) {
        const jobContentDigest = action.payload.jobContentDigest

        
        if (!imageCountInJobsMap.has(jobContentDigest)) {
          return
        }

        imageCountInJobsMap.delete(jobContentDigest)
      }
    })
  }

  
}

exports.pluginOptionsSchema = ({ Joi }) =>
  Joi.object({
    base64Width: Joi.number()
      .default(20)
      .description(`The width of the generated base64 preview image`),
    forceBase64Format: Joi.any()
      .valid(`png`, `jpg`, `webp`)
      .description(
        `Force a different format for the generated base64 image. Defaults to the same format as the input image`
      ),
    useMozJpeg: Joi.boolean().description(
      `The the mozJpeg library for encoding. Defaults to false, unless \`process.env.GATSBY_JPEG_ENCODER\` === \`MOZJPEG\``
    ),
    stripMetadata: Joi.boolean().default(true),
    defaultQuality: Joi.number().default(50),
    
    failOnError: Joi.boolean().default(true),
    failOn: Joi.any()
      .valid(`none`, `truncated`, `error`, `warning`)
      .default(`warning`)
      .description(`Level of sensitivity to invalid images`),
    defaults: Joi.object({
      formats: Joi.array().items(
        Joi.string().valid(`auto`, `png`, `jpg`, `webp`, `avif`)
      ),
      placeholder: Joi.string().valid(
        `tracedSVG`,
        `dominantColor`,
        `blurred`,
        `none`
      ),
      quality: Joi.number(),
      breakpoints: Joi.array().items(Joi.number()),
      backgroundColor: Joi.string(),
      transformOptions: Joi.object(),
      tracedSVGOptions: Joi.object(),
      blurredOptions: Joi.object(),
      jpgOptions: Joi.object(),
      pngOptions: Joi.object(),
      webpOptions: Joi.object(),
      avifOptions: Joi.object(),
    }).description(
      `Default options used by gatsby-plugin-image. \nSee https://gatsbyjs.com/docs/reference/built-in-components/gatsby-plugin-image/`
    ),
  }).custom(value => {
    const shouldNotFailOnError = !value.failOnError

    if (shouldNotFailOnError) {
      
      if (!process.env.GATSBY_WORKER_ID) {
        console.warn(
          `[gatsby-plugin-sharp]: The "failOnError" option is deprecated. Please use "failOn" instead.`
        )
      }

      return {
        ...value,
        failOn: `none`,
      }
    }

    return {
      ...value,
    }
  })
