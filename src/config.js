// Runtime configuration.
//
// Values come from window.WebUiConfig (public/config.js, regenerated at container start by
// scripts/generateConfig.js) and fall back to the REACT_APP_* values baked in at build time.
// One image can then serve dev, stage and prod.
const runtimeConfig = (typeof window !== "undefined" && window.WebUiConfig) || {};

const pick = (key, buildValue) =>
  runtimeConfig[key] !== undefined && runtimeConfig[key] !== null
    ? runtimeConfig[key]
    : buildValue;

const config = {
  GRAPHQL_URL: pick("REACT_APP_GRAPHQL_URL", process.env.REACT_APP_GRAPHQL_URL),
  SERVER_URL: pick("REACT_APP_SERVER_URL", process.env.REACT_APP_SERVER_URL),
  MAP_GENERATOR_URL: pick(
    "REACT_APP_MAP_GENERATOR_URL",
    process.env.REACT_APP_MAP_GENERATOR_URL
  ),
  MAPILLARY_CLIENT_TOKEN: pick(
    "REACT_APP_MAPILLARY_CLIENT_TOKEN",
    process.env.REACT_APP_MAPILLARY_CLIENT_TOKEN
  ),
  DIGITRANSIT_URL: pick(
    "REACT_APP_DIGITRANSIT_URL",
    process.env.REACT_APP_DIGITRANSIT_URL
  ),
  DIGITRANSIT_APIKEY: pick(
    "REACT_APP_DIGITRANSIT_APIKEY",
    process.env.REACT_APP_DIGITRANSIT_APIKEY
  ),
};

export default config;
