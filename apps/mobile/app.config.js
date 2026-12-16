// Lets the GitHub Pages build serve the app from a sub-path (e.g. /axemax-studio/app).
// Local `expo start` is unaffected because EXPO_BASE_URL is unset there.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...(config.experiments || {}),
    ...(process.env.EXPO_BASE_URL ? { baseUrl: process.env.EXPO_BASE_URL } : {}),
  },
})
