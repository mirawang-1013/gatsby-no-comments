exports.testAPIHook = ({ reporter }) => {
  const activity = reporter.activityTimer(`spinner activity`)
  activity.start()
  
}