import reporter from "./reporter"
import { setToken } from "./util/manage-token"


export async function logout(): Promise<void> {
  await setToken(null, ``)
  reporter.info(`You have been logged out of Gatsby Cloud from this device.`)
}
