export const onRouteUpdate = () => {
  
  if (process.env.NODE_ENV === `production` && typeof FB === `function`) {
    window.FB.AppEvents.logPageView()
  }
}
