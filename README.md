# HSL Map Web UI

## Install

### Clone the repo via git

```bash
git clone https://github.com/HSLdevcom/hsl-map-web-ui
```

### Install dependencies

Requires Node 24.

```bash
cd hsl-map-web-ui && npm install
```

### Digitransit apikey

Create your own apikey for Digitransit (<https://portal-dev-api.digitransit.fi>)
Copy .env to .env.local and place your apikey to `REACT_APP_DIGITRANSIT_APIKEY` variable.

## Run

### Start in development mode

```bash
npm start
```

Runs at <http://localhost:3000/kuljettaja>

### Build and run in production mode without Docker

```bash
npm run build
npm i -g serve
mkdir build/kuljettaja/ # Needs to be moved under subdirectory, because the app is served under /kuljettaja-path
mv build/* build/kuljettaja/
serve build/
```

Runs at <http://localhost:3000/kuljettaja/>

### Lint, test and build (what CI runs)

```bash
npm run check-and-build
```

### Build and run in Docker container

```bash
docker build --target production -t hsl-map-web-ui .
docker run -d -p 0.0.0.0:3000:3000 -e APP_ENV=dev -e DIGITRANSIT_APIKEY=<your-key> hsl-map-web-ui
```

One image serves every environment. At start-up `scripts/generateConfig.js` writes
`build/config.js` (`window.WebUiConfig`), which overrides the values baked in at build time:

- `APP_ENV` (`dev`, `stage` or `prod`) loads the committed `.env.<APP_ENV>`. If it's unset, the build-time `.env.prod` values are used.
- Any `REACT_APP_GRAPHQL_URL`, `REACT_APP_SERVER_URL`, `REACT_APP_MAP_GENERATOR_URL`, `REACT_APP_MAPILLARY_CLIENT_TOKEN`, `REACT_APP_DIGITRANSIT_URL` or `REACT_APP_DIGITRANSIT_APIKEY` set in the container environment overrides that.
- `DIGITRANSIT_APIKEY` works as an alias of `REACT_APP_DIGITRANSIT_APIKEY`.

`REACT_APP_ROOT_PATH` and `homepage` stay build-time only.

Note! Package.json defines the app will be run under `/kuljettaja` -path. To test your build on `localhost:3000`, change homepage to `/` and env as `REACT_APP_ROOT_PATH=/`

## Release

Images are built by the shared `ci-cd.yml` workflow: `edge` from `main`, and `X.Y.Z` from `v*` tags.

```bash
npm version <x.y.z>
git push --follow-tags
```

## License

AGPL-3.0-only © [HSL](https://github.com/HSLdevcom)
