exports.testAPIHook = ({ reporter }) => {
  const activity = reporter.createProgress(
    `progress activity`,
    100,
    0
  )
  activity.start()
  
}
