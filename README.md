# Greenroom — iPhone personal music player

A Spotify-inspired, ad-free installable web app. It searches Internet Archive audio records and only displays records whose catalogue metadata declares a Creative Commons or Creative Commons public-domain licence.

## Important
- This is a prototype/PWA project, not a native App Store app.
- It uses the Internet Archive catalogue; catalogue availability and streaming depend on that service.
- The licence filter is deliberately conservative, but users should still check the individual item's licence/attribution terms before reuse or redistribution.
- Background playback and lock-screen controls are subject to iOS Safari/PWA behaviour and are not guaranteed like a native iOS audio app.
- The app itself contains no advertising, account system, subscription or payment code.

## Publish for iPhone
Host the contents of this folder on any HTTPS static host (for example Render Static Sites). Then open the HTTPS URL in Safari on iPhone → Share → Add to Home Screen.

No server or database is required. Liked songs and recent history are stored locally in the browser on that iPhone.

## Local preview
Serve this folder from an HTTPS host or localhost. Opening `index.html` directly may prevent the service worker from working.
