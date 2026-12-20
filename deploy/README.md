# Serving A Little Love under /fka/

This is an independent static mount. Keep the domain and its existing application on their current host. GitHub Pages remains a separate copy. The root page, other projects, blog code and navigation do not need changes.

## Package

From a clean checkout, build a release containing only runtime files, art descriptions and the asset ledger. Keep the Nginx snippet outside the public directory.

```sh
release=$(git rev-parse --short=12 HEAD)
git archive --format=tar.gz --prefix=fka/ --output="/tmp/fka-$release.tar.gz" HEAD index.html css js assets ASSET-LEDGER.md ART-PROMPTS.md
shasum -a 256 "/tmp/fka-$release.tar.gz"
```

## Install on the web host

1. Compare the uploaded archive checksum with the local one. Create a new directory under `/srv/fka/releases/` named for the revision. Extract the archive there. It contains the directory `fka/` with `index.html` immediately inside.
2. Record the old `/srv/fka/current` target, if any. Create a temporary symlink to the new revision directory and rename it atomically to `/srv/fka/current`. Keep the previous release.
3. On the first install only, inspect the active HTTPS virtual host. Check for conflicting locations and preserve a backup of its configuration outside included directories. Install [fka.conf](fka.conf) as a snippet and include it once inside the HTTPS server block that handles the domain. Preserve existing policies and all other routes. Test with `nginx -t` before a graceful reload. No blog restart or DNS change is needed.
4. Check the homepage, the redirect from `/fka`, the HTML and MIME types under `/fka/`, a 404 for a missing file and a 206 for an MP3 range request. Run the browser suite with SITE pointing at the published directory including its trailing slash.
5. If checks fail, restore the previous symlink. For an initial install, restore the backed-up virtual host, test the old configuration and gracefully reload.

Both copies use relative paths. Browser storage is scoped to the origin, so settings, notes and locally added songs are separate on each domain. Playlist configuration can travel between them.
