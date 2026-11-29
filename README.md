# Riftunia website (`web/`)

A small static site: plain HTML and CSS, the game's palette, and its pixel font for headings
(Press Start 2P, self-hosted under the SIL Open Font License, `assets/fonts/OFL.txt`, credited in
the footer). One small first-party script (`assets/site.js`) sizes the pixel art and moves the
header; no cookies, no analytics, nothing loaded from another site. Contact everywhere:
support@riftunia.com (mailto). The all-realms unlock is the **Rift Key**; the old placeholder name appears
nowhere.

| Page | File | What it is |
| :-- | :-- | :-- |
| Home | `index.html` | A short landing page whose one job is the App Store (B-287): parallax header, wordmark, "Make real songs with a pixel band." / "You don't need to play an instrument: whatever you tap sounds good. There's no way to lose, but gold medals take real rhythm.", the App Store badge (all on the first screen at 1440 x 900 and 1280 x 800); two story lines plus the free/paid & trust line ("Play 3 realms, Jam and the Daily Song free, with no ads. All ages · Family Sharing included. One purchase unlocks the rest."); four gameplay phone frames with short captions; Realms (three large banners plus six silhouettes, including The Eternal for The Spire); The band (five hero cards); footer with the badge again and small links. No prices on the home page |
| Press kit | `press/index.html` | Facts, and downloads: wordmark, app icon, key art (wide and portrait), realm banners, social card, the battle clip and screenshots; the font credit and copyright |
| Privacy Policy | `privacy/index.html` | Same text as `docs/release/privacy-policy.md` on main; keep the two in step. Also carries Apple's trademark credit line (needed wherever the App Store badge is used) |
| Support | `support/index.html` | support@riftunia.com and a short FAQ (restore, Family Sharing, saving songs, no sound, bug reports) |
| Song link landing | `s/index.html` | B-89 / A-25: where a song link (`https://riftunia.com/s/#<song>`) lands without the app. Reads the song's name, realm and credit from the link's `#fragment` in the browser (section "Song links" below). Its own self-contained style; no requests |
| Universal links | `.well-known/apple-app-site-association` | B-89: tells iOS that `/s/` links open Riftunia. `TEAMID` placeholder (never commit the real one) |

Links between pages are relative, so the site works at a domain root or under a sub-path.
To look at it locally: `python3 -m http.server 8000 --directory web`, then open http://localhost:8000/.

## The pixel rule and its check (owner, 2026-11-24)

Nothing is ever stretched (drawn aspect = natural aspect), and every piece of pixel art is drawn at
a whole number of **device** pixels per **art** pixel with `image-rendering: pixelated`.
`data-art` on an image = file pixels per art pixel (the art/marketing files are 2x, so `2`).
`site.js` does the sizing: `data-fit="contain"` (largest whole scale that fits the box),
`data-fit="best"` (one step larger when that crops no more than 8 %). No CSS background
images (the check can't see them). Screen captures (`data-photo`) and the clip are exempt from the
whole-scale rule (they are photos of a phone screen), not from the aspect rule.

Sprites (all pixel art except the 2x illustration files marked `data-hires`: header layers and
realm banners) must also be a whole number of **CSS** pixels per art pixel (1x, 2x, 3x). The device
rule alone let the hero cards through at 2.5x CSS (160 px from 64 px), because on a 2x screen that
is 5 device pixels per art pixel (owner review 5).

`node tools/check_site_images.mjs` serves `web/`, opens every page in headless Chrome at eight sizes
(desktop 1440 x 900 @2x, 1920 x 1080 @1x, 1366 x 768 @1x; tablet 768 x 1024 and 820 x 1180 @2x;
phone 390 x 844 and 430 x 932 @3x, 375 x 667 @2x) and fails on any stretched image, any non-whole
scale, any non-pixelated pixel art or any CSS background image. `--shots <dir>` also saves the home
page at each size; `--root <dir>` checks another copy of the site. Run before every site commit.
(Run against the previous version it flags the squished realm-card bosses, 128 x 128 drawn about
230 x 128.)

## The App Store badge (`assets/badges/`)

Apple's official "Download on the App Store" badge (black, en-US), downloaded unmodified from
Apple's marketing toolbox (`toolbox.marketingtools.apple.com`, 2026-11-24). Until launch it shows
at full strength with "Coming soon" under it (owner, 2026-11-26: the greyed version "is broken"; it was greyed before), in the header and again in the footer. Apple's
guidelines say not to modify the badge and to use one per layout, and offer a "Pre-order on the
App Store" badge for a pre-order page: when the App Store page exists, link the badge (or swap in
the pre-order badge), drop the "Coming soon" line (`.store.soon` in both places).
The credit line ("Apple, the Apple logo and App Store are trademarks of Apple Inc.") is on the
Privacy page, where the site's legal notices are.

## Gameplay clips and their sound (`assets/clips/`, `scripts/capture_web_clips.sh`)

Four phone frames: "Play the pads" (battle), "Bosses curse the music" (curse), "Gear changes your
sound" (Party screen), "Or just jam" (Jam). Clips autoplay muted (browsers block autoplay with
sound). Each `<video data-sound>` gets a sound button from `site.js`: "Tap for sound", then a
speaker to mute again (a real `<button>` with `aria-pressed` and a label naming the clip). One clip
plays sound at a time; a clip goes quiet when less than a third of it is in view or the page is
hidden. With reduced motion the clips stay still until someone asks for sound. Only clips that
have an audio track get `data-sound`. Since 2026-11-26 (web/release-2, install 33) the battle (Crypt,
2 bars at 84 BPM, 5.7 s) and the Jam (Tavern, 2 bars at 104 BPM, 4.6 s) are clips with sound, both
-16 LUFS, played by the DEBUG autoplay bot; the curse and the party are stills from
`docs/release/screenshots/6.9` (the curse take had the pause menu at its end and the party screen
has no musical loop). The phone frames take each file's own aspect (`aspect-ratio: auto`), so a
1320 x 2868 still (Pro Max, 603 x 1310) and an iPhone 17 clip (402 x 874) both fit. The ringer
switch can't be toggled in the simulator; `<video>` sound on iPhone follows the media volume, not
the ringer, but check it on a phone.

`scripts/capture_web_clips.sh` builds main, installs it on the simulator, and for each scene records
the screen and the game's own audio (`tools/sim_capture.swift`: a Core Audio process tap on the app
process, so nothing else on the Mac), then `tools/web_clip_transcode.swift` cuts a loop of whole
bars at the realm's tempo (2 bars: Crypt 84, Glade 82, Tavern 104 BPM), starting where the loop's
end best matches its start, crossfades the seam (no click), normalises to -16 LUFS (BS.1770) with a
-1 dBFS ceiling, and writes 402 x 874 H.264 + AAC with a poster. **It needs permission for the app it
runs from to record system audio** (System Settings > Privacy & Security > Screen & System Audio
Recording > System Audio Recording Only; already allowed on the owner's Mac as of 2026-11-26); without
it macOS hands the tap silence and the script stops and says so. The battles come from main's autoplay
bot (`-autoplay <seed>`), not `-demoPerformance` (never merged). `--app <path>` reuses a built Debug app
instead of building `--ref`; `--sim` names your own simulator (shut it down afterwards). Look at every
take (a special's banner, a WARD prompt or a pause can land in the loop) and re-run with `--only`. Then make each
frame `<video src="assets/clips/<scene>.mp4" poster="assets/clips/<scene>-poster.jpg" width="402"
height="874" data-autoplay data-sound autoplay muted loop playsinline preload="metadata">`.

## The header (`assets/header/`)

art/marketing's "At the Gate" layers (`69521b1`, owner approved): `wide/` (960 x 540 art px, 16:9)
on desktop and tablets, `portrait/` (540 x 960) on phones (`max-aspect-ratio: 7/10`), each
`sky`, `bosses`, `castle`, `staff-01`/`02` (the note river's two frames) and `heroes`, all full
frame so they stack at one size.

- Every layer covers the full width at the smallest whole scale that does (owner review 4: no bands
  or seams at the sides on phones); the sides crop. On 375 to 390 px phones the portrait art (540 art
  px wide, the heroes spread across about 500 of them) loses the Sorceress at the right edge and part
  of the Fighter; a portrait set with the three heroes closer together would keep them all in view.
- Height: the whole art when it fits above the intro lines; else the cliffs below the heroes' feet
  crop. On wide screens, if the headline, badge and "Coming soon" still don't fit on the first
  screen, they rise over the art's lower edge on a dark gradient (`.intro.over`). The check enforces
  it (`[data-above-fold]`, desktop sizes).
- The wordmark (360 x 120 art px) at the largest whole scale that fits the sky band above the
  castle and between the bosses.
- Motion (`site.js`): with scroll and a mouse pointer the layers drift, far ones least, in whole art
  pixels; the bosses bob 3 art px in single-pixel steps; the note river alternates frames.
  `prefers-reduced-motion`: nothing moves, the hero cards stay on their first frame, and the clip
  doesn't autoplay (it gets controls).

## Realms, the band, page head

- **Realms**: `assets/realms/banner-<realm>.png` (art/marketing `6c663e8`, on main as `2c78027`; 600 x
  250 art px), one per row at the largest whole scale up to 1100 px (900 px on a 2x desktop),
  full width on phones; names only.
- **The band**: each hero's in-game idle (`hero_<id>_idle_01/02`, 64 x 64) at a whole scale, one
  frame per beat at 84 BPM; parts from `characters.json` `slots` (Fighter bass, Cleric harmony,
  Sorceress lead, Bard harmony or lead, Necromancer bass or lead). No other text.
- **Head**: title "Riftunia — Make real songs with a pixel band", description "Make real songs with a pixel band. You don't need to play an instrument: whatever you tap sounds good. There's no way to lose, but gold medals take real rhythm." (B-287: never "RPG", "rhythm game", "toy", or "for kids");
  `og:image` = `assets/social/og-card.png` with an absolute `https://riftunia.com/...` URL;
  favicons 16, 32 and 180 from art/marketing.

## Before publishing (fill-ins)

- `[date]` on Privacy.
- At launch: link the App Store badge (header and footer), drop its "Coming soon", replace
  `APPSTOREID` on `s/`, and add the `apple-itunes-app` meta tag noted in `index.html`.
- "There's no sound": says audio plays with the Ring/Silent switch on (ADR 0012); confirm on a phone (O-03).
- The app has Firebase Analytics since 2026-11-25 (B-91, owner); the site itself still has none.
  The Privacy page, `docs/release/privacy-policy.md`, the App Privacy answers and the privacy
  manifest change together.
- **Keep in step:** the Privacy page carries `docs/release/privacy-policy.md` word for word (web/release-2).

## Turning on GitHub Pages

This repo (`cryptsynth-ios`) is private, and Pages on a private repo needs a paid GitHub plan.
The simplest free setup is a separate **public** repo that holds only this folder.

**Recommended: a user site, `provostprovost.github.io`.**
1. On GitHub, create a public repo named exactly `provostprovost.github.io`.
2. Copy everything in `web/` (including the hidden `.nojekyll` file and `.well-known/`) to the root
   of that repo and push it. `art/` (art/marketing's source files) and `README.md` are not used by the
   pages and can be left out.
3. Repo Settings > Pages: Source "Deploy from a branch", branch `main`, folder `/ (root)`. The site
   appears at `https://provostprovost.github.io/` within a minute or two.

A user site is served from the domain root, so it can also hold `/.well-known/apple-app-site-association`,
which song links need (below). A project site (`provostprovost.github.io/<repo>/`) can't.

Alternative: if this repo is made public, or the plan allows Pages on private repos, copy
`github-pages-workflow.yml.example` to `.github/workflows/pages.yml` and set Pages to Source
"GitHub Actions"; it publishes `web/` on every push to main. The site is then at
`https://provostprovost.github.io/cryptsynth-ios/`.

A custom domain works with either: Settings > Pages > Custom domain, plus the DNS records GitHub
shows, and "Enforce HTTPS". The pages, the social card (`og:image`), the app's Associated Domains
(`applinks:riftunia.com`) and support@riftunia.com all assume **riftunia.com**, so the site should be
published there (or those change together).

## URLs for App Store Connect (on riftunia.com)

| App Store Connect field | URL |
| :-- | :-- |
| Privacy Policy URL (App Privacy) | `https://riftunia.com/privacy/` |
| Support URL (version page) | `https://riftunia.com/support/` |
| Marketing URL (optional) | `https://riftunia.com/` |

The same two URLs go in `Core/AppFlow/AppLinks.swift` (today placeholders under
`/cryptsynth/privacy` and `/cryptsynth/support`), so Credits opens the published pages. The lead
changes them once the site is live (R-052).

## Song links (B-89, ADR 0016)

Moved here from `web/links/` (web/release-2) so the site folder is the one thing to publish: `s/index.html`
is served at `https://riftunia.com/s/`, `.well-known/apple-app-site-association` at
`https://riftunia.com/.well-known/apple-app-site-association` (no extension; GitHub Pages serves it as
JSON once Jekyll is off: `.nojekyll` at the root, or keep Jekyll and put `include: [".well-known"]` in its
`_config.yml`). The app's Associated Domains entitlement is `applinks:riftunia.com`
(`Config/Cryptsynth.entitlements`, full bundle only).

**Two placeholders, filled only on the published copy (never committed here):**
1. `TEAMID` in `apple-app-site-association`: the Apple Developer Team ID, so the line reads
   `"appIDs": ["<TEAM ID>.com.provost.riftunia"]` (`verify.sh` fails on anything but the placeholder).
2. `APPSTOREID` in `s/index.html` (the App Store button): the app's numeric Apple ID from App Store
   Connect (App Information), so the link reads `https://apps.apple.com/app/id<number>`.

**The page:** static and self-contained. It decodes only the payload's plain head (format version,
realm, name word codes, credits; format 2 also a Master Songbook owner's cover style and own name,
B-150); its tables are copies of `Core/Links/SongLinkVocabulary.swift` and `BardName`
(`SongLinkTests.test_B89_landingPageTablesMatch` and `SongFormatTests.test_B183_landingPageCopyMatches`
fail if they drift; `tools/gen_name_filter.py --check` keeps its name filter in step). The nine song covers
are inline data URIs. The own name is shown with `textContent` only. "Open in Riftunia" uses the
`riftunia://s/#…` scheme, which also works on builds without universal links. The fragment never
reaches the server.

**Checks after publishing:**
- `curl -sI https://riftunia.com/.well-known/apple-app-site-association`: `200`, `content-type: application/json`, no redirect.
- `https://app-site-association.cdn-apple.com/a/v1/riftunia.com` shows the file (Apple's CDN can take a day).
- On a phone with the full-bundle build (`scripts/run_device.sh --full-bundle`; the `.dev` build has no
  Associated Domains), tap a song link in Notes or Messages: Riftunia opens on "song from a friend".
- In Safari without the app: the page shows the song's name, realm and credit, and makes no other request.
