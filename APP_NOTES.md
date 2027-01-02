# Notes on Joybox

What is specific to this app. The rules that all our forks share are in
[AGENTS.md](AGENTS.md).

- **Upstream:** [rosano/joybox](https://github.com/rosano/joybox)
- **Live site:** <https://joybox.pondersource.com>, published on every push to
  `master` (`.github/workflows/pages.yml`). The Atomic SDK is built there, so a
  local export does not have it.
- **Licenses:** [REDISTRIBUTION.md](REDISTRIBUTION.md)

## Commands

Use Node.js 22.

- `npm run setup` installs the packages and makes `.env` from `.env-sample`.
  Run this instead of `npm ci`: one of the packages tries to download browsers
  while it is installed, and setup skips that.
- `npm run build`, then `npm start` for <http://localhost:3000>
- `npm run export` saves the site as plain files in `dist/`
  (`tools/static-export.js`), after a build
- `npm test -- --ci` for the logic tests
- `npm --prefix acceptance ci`, then `npm --prefix acceptance test` for the
  browser tests. They use `dist/`, so build and export first. `stub.spec.cjs`
  replaces rs.js with [acceptance/rs-stub](acceptance/rs-stub/README.md);
  `remotestorage.spec.cjs` uses the real one with a local storage server.
- `npx olsk-spec-ui --ci` for upstream's interface tests, with `npm start`
  running and `127.0.0.1 loc.tests` in `/etc/hosts`. A group of these tests
  already fails in the upstream code, because items of one test are still there
  in the next (`Expected 1 elements, found 18`). They are not part of our
  automatic checks. Compare with the default branch before you blame a change.

The app switches on test shortcuts when the browser calls itself
`HeadlessChrome`. The browser tests therefore use another user agent.

## How items are saved

- One JSON document per item in `/joybox/jbx_documents/<id>`, and settings in
  `/joybox/jbx_settings/<key>`. This is upstream's format, so an account that
  was used with the original Joybox keeps working.
- [zerodatawrap](https://github.com/0dataapp/0datawrap) sits between the app and
  rs.js. It gets our build through `ZDRParamLibrary`.
- `os-app/_shared/RSStorage` is the storage chooser. It replaces OLSKCloud, and
  is shared with our fork of Kommit.
- `os-app/_shared/RSReplaced` is the notice for an edit that lost against another
  device. The version on the storage wins, and the person can choose "Use my
  version". Also shared with Kommit.
- When a change arrives, `os-app/open-play/main.svelte` updates the item object
  that is already in the list. OLSKCollection does not redraw an object that was
  replaced while the order stayed the same.
- LWS storages that need a sign-in do not work on a published site yet: rs.js
  needs one identity provider with a client ID for this app.

## Different from upstream

- Fission is gone, because our rs.js build has no backend for it.
- Links that people add are not sent to a proxy on another server. Upstream's
  proxy filled in titles and pictures. `JBX_PLAY_PROXY_URL_TEMPLATE` in `.env`
  turns a proxy on; `none` means off. YouTube links still get their player and
  picture.
- `svelte-dragdroplist` came from a repository that no longer exists.
  `os-app/_shared/JBXDragList` replaces it.
- The gazette and feedback scripts from `pkg.rosano.ca` are not loaded.

## Files from elsewhere

- `vendor/remotestoragejs-*.tgz`: package 15 of
  [our rs.js fork](https://github.com/pondersource/remotestorage.js), built from
  commit `e1544b19`. All our forks carry the same one.
- `vendor/remotestorage-widget-*.tgz`: the widget, the same as in Webmarks.
- `acceptance/rs-stub`: the same in all our forks. Change it everywhere or
  nowhere.
