// Writes build/config.js (window.WebUiConfig) from the container environment at start-up,
// so the same image can run in dev, stage and prod.
//
// 1. APP_ENV (dev | stage | prod) loads the committed env/.env.<APP_ENV> file, if set.
// 2. Any REACT_APP_* variable in the environment overrides it.
// 3. DIGITRANSIT_APIKEY is accepted as an alias of REACT_APP_DIGITRANSIT_APIKEY
//    (same name as the k8s `digitransit` secret used by the other services).
// Keys that end up unset are left out, so the build-time values are used for them.
const fs = require("fs");
const path = require("path");

const RUNTIME_KEYS = [
  "REACT_APP_GRAPHQL_URL",
  "REACT_APP_SERVER_URL",
  "REACT_APP_MAP_GENERATOR_URL",
  "REACT_APP_MAPILLARY_CLIENT_TOKEN",
  "REACT_APP_DIGITRANSIT_URL",
  "REACT_APP_DIGITRANSIT_APIKEY",
];

const ALIASES = {
  REACT_APP_DIGITRANSIT_APIKEY: "DIGITRANSIT_APIKEY",
};

const parseEnvFile = (content) => {
  const result = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
};

const buildConfig = (env, envDir) => {
  let fileValues = {};
  if (env.APP_ENV) {
    if (!/^[a-z0-9_-]+$/i.test(env.APP_ENV)) {
      throw new Error(`Invalid APP_ENV: ${env.APP_ENV}`);
    }
    const file = path.join(envDir, `.env.${env.APP_ENV}`);
    if (!fs.existsSync(file)) {
      throw new Error(`APP_ENV=${env.APP_ENV} but ${file} does not exist`);
    }
    fileValues = parseEnvFile(fs.readFileSync(file, "utf8"));
  }

  const config = {};
  for (const key of RUNTIME_KEYS) {
    const alias = ALIASES[key];
    if (env[key] !== undefined) {
      config[key] = env[key];
    } else if (alias && env[alias] !== undefined) {
      config[key] = env[alias];
    } else if (fileValues[key] !== undefined) {
      config[key] = fileValues[key];
    }
  }
  return config;
};

const renderConfig = (config) =>
  `window.WebUiConfig = ${JSON.stringify(config).replace(/</g, "\\u003c")};\n`;

if (require.main === module) {
  const root = path.join(__dirname, "..");
  const buildDir = process.env.BUILD_DIR || path.join(root, "build");
  const envDir = process.env.ENV_DIR || path.join(root, "env");
  const config = buildConfig(process.env, envDir);
  fs.writeFileSync(path.join(buildDir, "config.js"), renderConfig(config), "utf8");
  console.log(
    `Generated ${path.join(buildDir, "config.js")} (APP_ENV=${process.env.APP_ENV || "-"}, keys: ${Object.keys(config).join(", ") || "none"})`
  );
}

module.exports = { RUNTIME_KEYS, parseEnvFile, buildConfig, renderConfig };
