exports.testAPIHook =  ({ reporter }) => {
  const spinnerActivity = reporter.activityTimer(
    `control spinner activity`
  )
  spinnerActivity.start()
  
  spinnerActivity.end()

  const progressActivity = reporter.createProgress(
    `control progress activity`
  )
  progressActivity.start()
  
  progressActivity.done()
}