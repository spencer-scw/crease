# CREASE — Design Log

A running record of decisions made after `PROJECT.md` (the snapshot of
original intent). New entries at the top.

## 2026-05-03 — Bootstrap session

### PWA-first, Capacitor as the escape hatch
PROJECT.md originally said "PWA only, no app stores." Relaxed: PWA stays
the primary build target, but Capacitor is the named path if the project
earns wider use and wants store distribution. Capacitor wraps the same
Vite build with no source rewrite, so the choice can be deferred until
there's evidence to make it. Triggered by friction discovered during
this session: Chrome's gesture/fullscreen requirements, Firefox's
philosophical reluctance, Safari's missing APIs.

### First-class target: Chrome on Android
The only platform where everything we need actually works:

- `screen.orientation.lock()` works inside fullscreen + user gesture
- `requestFullscreen()` works for arbitrary HTML
- `display: standalone` strips browser chrome cleanly
- `beforeinstallprompt` enables our own Install pill

Firefox Android and iOS Safari are **degraded targets** — installable as
PWAs but with no programmatic fullscreen/orientation control. The folding
view on those platforms will need to either accept whatever orientation
the user is in, or show a "rotate your device" hint. Decided when the
folding view exists.

### Orientation lock at the picker→folding transition, not at launch
Chrome enforces fullscreen + user-gesture for `screen.orientation.lock()`.
The lock will be wired at the model-picker → folding-view transition,
which is already a user-gesture action. The `useLandscapeLock` hook is
parked in `src/` for that wiring.

### Locking is for stability, not just initial rotation
Subtle: orientation lock has two effects — (1) force landscape on entry,
(2) prevent rotation during the session. Effect (2) is the more important
one for a folding app, where the phone sits on a table getting bumped
while the user manipulates paper. YouTube needs (1) and not (2); Crease
needs both, but especially (2).

### Local dev HTTPS via mkcert
Self-signed certs (via `@vitejs/plugin-basic-ssl`) are not enough — Chrome
treats self-signed-bypassed origins as Not Secure and refuses to mark them
PWA-installable, so the install prompt never fires. mkcert with a
locally-trusted CA solves it. Per-device root CA install is a one-time
cost. `certs/` is gitignored. `vite.config.ts` auto-detects any `*.pem`
pair in `certs/` and serves HTTPS; falls back to HTTP if absent.

### Demo distribution: GitHub Pages
Live URL: `https://spencer-scw.github.io/crease/`. Deployed by
`.github/workflows/deploy.yml` on push to `main`. Build sets
`GITHUB_PAGES=true` to apply `/crease/` as the Vite base path. Manifest
`start_url` and `scope` use `./` so they resolve correctly under any base
path. **One-time GitHub setting**: Pages source must be set to "GitHub
Actions" before the first deploy can succeed.

### Security advisory chain via npm overrides
`npm audit` flagged 4 high-severity advisories all transitive through
`vite-plugin-pwa → workbox-build → @rollup/plugin-terser → serialize-javascript`.
`workbox-build@7.4.0` still pins `@rollup/plugin-terser@0.4.4` (uses
`serialize-javascript@6.x`, vulnerable). Workaround: `overrides` in
`package.json` forces `serialize-javascript@^7.0.5` (patched). Safe
because v6→v7 of `serialize-javascript` is a Node-engine bump only, no
API change. Revisit when workbox-build catches up upstream.

## Open questions

- **iOS folding-view fallback** — show a "rotate your device" overlay,
  or render responsive in either orientation? Decide when the folding
  view exists.
- **Portrait-locked folding as alternate path** — could lock to whatever
  orientation the user enters fullscreen in, rather than dictating
  landscape. Less polished than PROJECT.md's vision, but worth keeping
  available.
- **Font choice** — currently `system-ui`. The aesthetic ambition
  probably wants something more deliberate eventually.
