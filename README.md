# Hire4U
Hire4U is an intelligent recruitment and hiring platform designed to streamline candidate sourcing, profile evaluation, and recruitment workflows. It helps recruiters identify suitable candidates, assess job-role compatibility, and make faster, data-driven hiring decisions through an efficient and user-friendly interface.

## Source snapshot

- Website: deployed Sites release 70, source commit `64d40be06a88d56e90c82bb86e3fe98060e80968`.
- Chrome extension: v2.6.12, extracted unchanged from the deployed download package.

Generated ZIP archives are excluded from the source repository. The website automatically packages the reviewed extension source before development or build; run `npm run package:extension` from `website/` to regenerate the download separately.

## Project structure

- `website/` — editable React/Vinext application, server routes, database schema and migrations, assets, tests and build configuration.
- `extension/` — editable Chrome Manifest V3 extension, scripts, styles, assets, tests and licenses.

## Local development

Website (Node.js 22.13 or later):

```sh
cd website
npm ci
npm run dev
```

The website uses the existing Sites/Cloudflare Worker build and authentication/storage bindings; configure your own authorized runtime environment. See `website/README.md` and `website/ARCHITECTURE.md`. No live database records, credentials, environment secrets or candidate exports are included.

Chrome extension: open `chrome://extensions`, enable Developer mode, select **Load unpacked**, then choose `extension/`. It connects to the existing authenticated Hire4U site as configured in the release.

## Verification

```sh
cd website
node tests.mjs
node change-tests.mjs
node extension-test.mjs
cd ../extension
node checks.mjs
```

All four scripts passed during source recovery. The deployed extension ZIP SHA-256 is `f2394c3da8c9078f428da15b220f07967fad9d9c7a742db9924e30eea91369c4`.
