# FKA / A Little Love for ARI ♡

Come in from the rain. Put something on. Stay awhile.

An illustrated Vancouver evening by [Ben Amuwo](https://benamuwo.me). Built with Codex. [Open the sanctuary](https://benamuwo.me/fka/) · [Credits and provenance](ASSET-LEDGER.md)

Start in The Listening Room. Select **Scenes** or use the left and right arrows to explore four Vancouver scenes and six dreams for Ari. The dreams begin with **05 · Astral Tides**. Find the getaway in **08 · Ben & Ari**. **Sit together** clears the screen until you press Escape or the corner button. Press Space on the background to play or pause. Settings includes Stillness, which also follows the system's reduced-motion preference.

The clock uses Vancouver time. Weather and light are artistic choices. Make tea to bring the cup into view on a narrow screen. Each interior remembers its light, tea and window separately. Rain can play on its own, and opening a window lets more of it through.

## Keeping your place

Fresh visits start quietly. Open the playlist and choose **Continue on…** to take a shared recording and its position to another player. If your browser asks, tap **Resume**. Click the track or the queue icon to manage your playlist. The browser keeps the current track, position, queue, sound levels, repeat and shuffle settings, room preferences and a single letter in local storage. Imported audio is kept in IndexedDB where available. Removing a track removes its saved audio copy. Clearing site data or using a temporary browser profile can erase your session.

Letters are local, unencrypted and visible to anyone using the same browser profile. Other pages served on the same origin can also access browser storage. Avoid sensitive information on a shared device. Playlist JSON includes filenames, sizes, order and playback configuration. It excludes letters and audio. To move an imported track to a different browser, reselect its original file after importing the playlist.

## Running locally

Use `node tools/preview.mjs` from the project root and open [the preview](http://127.0.0.1:5129/). The preview supports byte ranges for audio seeking. The published site is static HTML, CSS and JavaScript, served from the root of main by GitHub Pages. No build step, runtime account, external service or API key is required.

For browser checks, run `node tools/check.mjs` with Playwright, Chromium and WebKit installed. PLAYWRIGHT_MODULE can point to a separate Playwright installation. SITE can select another deployment and SCREENSHOTS can point to an existing directory. The checks use temporary browser profiles and the included synthesized rain as an import fixture.

The optional offline render script needs Python, NumPy and LAME. Run `python3 tools/score.py` only when replacing the bundled audio. The website uses the finished MP3 files.

## Resonance

New public songs appear under Playlist → Resonance. Unedited default playlists grow automatically. Reordering, removing, importing a playlist or adding private music keeps your personal queue separate. A check mark means a song is already in your queue. Browser imports never publish. The three originals keep their local paths and IDs. Each of the eleven recordings has its own illustrated cover in the player, queue and Resonance list. The default eleven-song queue opens with those three, then plays Fission, Sirens, Mercury, Lament, Good, Mind Loaded, Requiem and Listen. The eight linked recordings require network access.
