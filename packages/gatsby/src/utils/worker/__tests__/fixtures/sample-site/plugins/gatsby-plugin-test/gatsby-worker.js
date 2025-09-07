exports.TEST_JOB_HANDLER = async ({ args }) => {
  global.jobs.executedInThisProcess.push(args)

  if (args.throw) {
    throw new Error(`ERRORED: ${args.description}`)
  }
  
  return {
    processed: `PROCESSED: ${args.description}`
  }
}