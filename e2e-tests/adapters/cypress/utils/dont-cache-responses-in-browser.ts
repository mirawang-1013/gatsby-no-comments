import { CyHttpMessages } from "cypress/types/net-stubbing"


export const WorkaroundCachedResponse = (
  req: CyHttpMessages.IncomingHttpRequest
): void | Promise<void> => {
  req.on("before:response", res => {
    res.headers["x-original-cache-control"] = res.headers["cache-control"]
    res.headers["cache-control"] = "no-store"
  })
  req.on("after:response", res => {
    res.headers["cache-control"] = res.headers["x-original-cache-control"]
    delete res.headers["x-original-cache-control"]
  })
}
