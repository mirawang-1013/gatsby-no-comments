declare global {
  namespace Cypress {
    interface Chainable<Subject = any> {
      
      waitForRouteChange: () => Chainable<Subject>
      
      waitForAPI: (lifeCycleName: string) => Chainable<Subject>
      
      waitForAPIorTimeout: (lifeCycleName: string, options?: WaitForApiOrTimeoutOptions) => Chainable<Subject>
    }
  }
}

export interface WaitForApiOrTimeoutOptions {
  timeout?: number
}

export {}