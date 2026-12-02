# Emirhan Eracar portfolio — instructions for every AI agent

## Purpose and authorization
This is the owner's live portfolio, https://emirhanas2.github.io/ . Speak Turkish in plain language. The owner wants AI assistants to add their finished videos and projects while preserving the existing charcoal/lime design. A request to add a video to this live site includes normal publication. If the user asks for a draft only, do not publish. Never request passwords or tokens in chat, embed credentials in source, or change repository/account permissions as part of content updates.

## Discover first
- Repository: https://github.com/emirhanas2/emirhanas2.github.io (branch `main`).
- GitHub Pages deploys the repository root from `main` automatically.
- Buildless HTML/CSS/JS; no installation or build required for the site.
- `data/catalog.json` is the source of truth. `catalog.js` must contain the identical array assigned to `window.PORTFOLIO_FILMS`.
- `index.html`, `style.css`, `app.js`: public site. Featured projects are rendered from catalog `featured: true`; do not hand-edit featured HTML for a new video.
- `assets/`: publicly served video files and covers.
- `admin/`: browser management panel. Its edits commit to this same repository. Fetch latest changes before editing to avoid overwriting another device's updates.
- `tools/add-video.py`: dependency-free Python 3 helper for adding videos, synchronizing both catalog files, and optionally publishing.
- `ai-site.json`: machine-readable project map.

## Standard task: add a video
1. Read this file and inspect `git status`. Preserve unrelated edits. Fetch/pull `main` with fast-forward only when the worktree is clean. Never force push, reset away changes, or assume a cached catalog is current.
2. Get the finished video (local MP4 or Google Drive file link), a cover (JPG/PNG/WebP), title, category, and short description. Infer from supplied project context; ask only for missing essentials. Inspect actual media before inventing descriptions. Make an AI cover only when requested/authorized and an image-generation tool is available; never claim a placeholder is AI generated.
3. Check existing titles, Drive IDs and filenames for duplicates. Keep one public version per work. Edit an existing record rather than duplicating it. Keep existing IDs stable, especially `ataturk`, `gta`, `futbol` used in the hero.
4. Run `python3 tools/add-video.py --help`. Use `--dry-run` first, then the same arguments with `--publish` for an authorized live addition. It accepts `--video /absolute/file.mp4` OR `--drive-url https://drive.google.com/file/d/ID/view`, `--cover /absolute/cover.webp`, `--title`, `--category`, `--detail`, `--description`; optional `--featured`, `--landscape`, `--duration SECONDS`.
5. MP4 limit in this workflow: 90 MiB per file (GitHub rejects very large Git blobs). Cover limit: 12 MiB. Prefer optimized web assets. For larger videos use a publicly watchable Drive link, or optimize with user-authorized tools. Do not delete originals. Drive files must be “Anyone with the link / Viewer”; verify anonymous access. The helper does NOT change Drive permissions.
6. Validate paths, title/cover/video match, syntax (`node --check app.js`, `node --check catalog.js`), counts and lack of duplicates. Preview locally when browser tools are available. Cover uploads must stay under `assets/`; no secrets, original archive folders or unrelated workspace files may be staged.
7. Publish only reviewed paths. The helper uses one commit for catalog and assets. If it fails after committing/pushing, inspect `git status`, `git log`, and remote state before retrying. Do not add the video twice. If GitHub credentials are unavailable, prepare the change and ask for a supported GitHub sign-in; do not invent success.
8. Verify the matching Pages workflow succeeds, then check the live page/catalog and new media. With GitHub CLI: `gh run list --repo emirhanas2/emirhanas2.github.io --limit 3`, then `gh run watch RUN_ID --repo emirhanas2/emirhanas2.github.io --exit-status`. Without CLI, use available GitHub tools or browser. Report the real live link and what changed, or clearly state a blocker.

## Categories
`oyun`: Oyun hikâyeleri; `futbol`: Kayıt Dışı Futbol; `finans`: Finans hikâyeleri; `sinematik`: Sinematik hikâyeler; `arsiv`: Denemeler & referanslar; `produksiyon`: Film & prodüksiyon.

## Editing / removing / reordering
Edit `data/catalog.json`, then regenerate `catalog.js` with JSON serialization (never execute arbitrary data as code). Preserve unknown fields. A record needs `id`, `title`, `category`, `label`, `detail`, `poster`, `filename`, and either `localVideo` or `driveId`. `poster` and `localVideo` are relative to `assets/`, without a leading slash. Optional: `description`, `featured`, `landscape`, `duration`, `generatedCover`.
Removing means remove the catalog record, not the user's Drive source file. Updating a cover means copy a new asset and point the record to it. Always commit the JSON and JS together. Do not reintroduce previously removed reference videos or duplicates from old inventories. For removal of a hero item, verify the hero adapts correctly. Do not publish hidden test/sample videos; test with isolated fixtures.

## Security and constraints
Do not add remote-control endpoints, put GitHub tokens in files, or expose local machines to the internet. Other AIs need repository/file access plus authorized GitHub write access; this project cannot give every chat service automatic access. The public management panel uses a user-supplied fine-grained GitHub key in tab memory, limited to this repo's Contents read/write. Never persist that key or print it. Drafts in that panel are device-local; published changes are shared.
