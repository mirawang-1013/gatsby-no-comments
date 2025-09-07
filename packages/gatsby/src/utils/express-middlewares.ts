import type { TrailingSlash } from "gatsby-page-utils"
import express from "express"
import type { IGatsbyState } from "../redux/types"
import { findPageByPath } from "./find-page-by-path"

export const configureTrailingSlash =
  (getState: () => IGatsbyState, option: TrailingSlash | undefined) =>
  (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ): void => {
    const method = req.method.toLocaleLowerCase()
    if (![`get`, `head`].includes(method)) {
      next()
      return
    }

    if (req?.path.split(`/`)?.pop()?.includes(`.`)) {
      
      next()
      return
    }

    if (req.path.length <= 1) {
      next()
      return
    }

    
    const page = findPageByPath(getState(), req.path)

    if (page) {
      if (option === `never`) {
        if (req.path.slice(-1) === `/` && page.path !== req.path) {
          
          const query = req.url.slice(req.path.length)
          res.redirect(301, req.path.slice(0, -1) + query)
          return
        } else {
          
          
          
          
          const BASE = `http://localhost`
          const urlToMessWith = new URL(req.url, BASE)
          urlToMessWith.pathname += `/`

          
          
          req.url = urlToMessWith.toString().replace(BASE, ``)
        }
      } else if (option === `always`) {
        if (req.path.slice(-1) !== `/` && page.path !== req.path) {
          
          const query = req.url.slice(req.path.length)
          res.redirect(301, `${req.path}/${query}`)
          return
        }
      }
    }

    next()
  }
