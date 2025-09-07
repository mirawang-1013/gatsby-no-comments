import type { PlaywrightTestConfig } from "@playwright/test"
import { devices } from "@playwright/test"





const config: PlaywrightTestConfig = {
  testDir: "./playwright",
  
  timeout: 30 * 1000,
  expect: {
    
    timeout: 5000,
  },
  
  forbidOnly: !!process.env.CI,
  
  retries: process.env.CI ? 2 : 0,
  
  workers: process.env.CI ? 1 : undefined,
  
  reporter: "html",
  
  use: {
    
    
    
    
    headless: !!process.env.CI,
    
    actionTimeout: 0,
    
    baseURL: "http://localhost:9000",

    
    trace: "on-first-retry",
  },
  
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  
  
}

export default config
