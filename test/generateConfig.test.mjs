import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  parseEnvFile,
  buildConfig,
  renderConfig,
} = require("../scripts/generateConfig.js");

const envDir = fs.mkdtempSync(path.join(os.tmpdir(), "web-ui-env-"));
fs.writeFileSync(
  path.join(envDir, ".env.test"),
  [
    "# comment",
    "REACT_APP_GRAPHQL_URL=https://example.test/jore/graphql",
    'REACT_APP_SERVER_URL="https://example.test/server"',
    "REACT_APP_DIGITRANSIT_APIKEY=",
    "PORT=3000",
  ].join("\n")
);

test("parseEnvFile handles comments, quotes and empty values", () => {
  const parsed = parseEnvFile(fs.readFileSync(path.join(envDir, ".env.test"), "utf8"));
  assert.equal(parsed.REACT_APP_GRAPHQL_URL, "https://example.test/jore/graphql");
  assert.equal(parsed.REACT_APP_SERVER_URL, "https://example.test/server");
  assert.equal(parsed.REACT_APP_DIGITRANSIT_APIKEY, "");
});

test("without APP_ENV or overrides the config is empty", () => {
  assert.deepEqual(buildConfig({}, envDir), {});
});

test("APP_ENV loads the env file, environment overrides it", () => {
  const config = buildConfig(
    {
      APP_ENV: "test",
      REACT_APP_SERVER_URL: "https://override.test",
      DIGITRANSIT_APIKEY: "k",
    },
    envDir
  );
  assert.equal(config.REACT_APP_GRAPHQL_URL, "https://example.test/jore/graphql");
  assert.equal(config.REACT_APP_SERVER_URL, "https://override.test");
  assert.equal(config.REACT_APP_DIGITRANSIT_APIKEY, "k");
  assert.equal(config.PORT, undefined);
});

test("unknown or unsafe APP_ENV fails", () => {
  assert.throws(() => buildConfig({ APP_ENV: "missing" }, envDir));
  assert.throws(() => buildConfig({ APP_ENV: "../etc" }, envDir));
});

test("renderConfig produces a script assigning window.WebUiConfig", () => {
  const out = renderConfig({ REACT_APP_GRAPHQL_URL: "</script>" });
  assert.match(out, /^window\.WebUiConfig = /);
  assert.ok(!out.includes("</script>"));
});
