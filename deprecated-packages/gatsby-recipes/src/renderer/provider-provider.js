

import React from "react"

export const useProvider = provider => {
  
  
  
  const providers = {
    contentful: {
      accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
    },
  }

  return providers[provider]
}


