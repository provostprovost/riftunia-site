# riftunia-site

The website for Riftunia (riftunia.com): the landing page, the privacy policy (`/privacy/`) and the
support page (`/support/`) that the App Store listing links to.

Plain HTML and CSS: no frameworks, no build step, no scripts, no analytics, no cookies, no web fonts.
Images in `img/` are copied from the game repo (`provostprovost/cryptsynth-ios`,
`Resources/Assets.xcassets/`); the favicons are the app icon scaled down.

Preview locally:

```sh
python3 -m http.server 8080
```

then open http://localhost:8080/.

Not published yet. Going live: see [PUBLISHING.md](PUBLISHING.md).
