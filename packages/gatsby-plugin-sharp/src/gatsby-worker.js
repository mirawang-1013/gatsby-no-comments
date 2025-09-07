const path = require(`path`)
const queue = require(`async/queue`)
const { cpuCoreCount } = require(`gatsby-core-utils/cpu-core-count`)
const { processFile } = require(`./process-file`)

exports.IMAGE_PROCESSING_JOB_NAME = `IMAGE_PROCESSING`






const q = queue(
  async ({ inputPaths, outputDir, args }) =>
    processFile(
      inputPaths[0].path,
      args.operations.map(operation => {
        return {
          outputPath: path.join(outputDir, operation.outputPath),
          args: operation.args,
        }
      }),
      args.pluginOptions
    ),
  
  process.env.GATSBY_WORKER_POOL_WORKER ? 1 : Math.max(1, cpuCoreCount() - 1)
)


exports.IMAGE_PROCESSING = ({ inputPaths, outputDir, args }) => {
  if (args.isLazy) {
    return Promise.resolve()
  }

  return new Promise((resolve, reject) => {
    q.push({ inputPaths, outputDir, args }, function (err) {
      if (err) {
        return reject(err)
      }

      return resolve()
    })
  })
}
