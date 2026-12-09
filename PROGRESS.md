# ModShift — Progress

Current state, open work and maintainer notes. The phase-by-phase log (phases 1–22 and the first real-world fixes) is in [HISTORY.md](HISTORY.md).

## Known limitations

- **Live APIs:** tested by the maintainer on a Modrinth `.mrpack` (Fabric) and a CurseForge
  export with a real key (see above). Still not run against the real services: a Forge/NeoForge
  pack (cross-loader, compatibility layers), the GitHub Releases source, the GitHub Action.
- `migrate` needs a loader version (`--loader-version` or `target.loaderVersion`), except when the
  source pack already uses the same loader and Minecraft version.
- Resource packs and shaders are analysed only when a CurseForge export (or a folder) lists them
  with the mods. In a `.mrpack` they sit in the index's non-mod files and are copied unchanged
  (when they still satisfy the `.mrpack` format), not checked.
- Alternatives (name or category search) and mod-id/slug matches are heuristics: always check
  them.
- Unapplied fallbacks for lack of an official source: NeoForge ← Forge (1.20.1), Spigot ← Bukkit.
- Compatibility layers are only reported for the documented combinations (Connector on NeoForge
  1.21.1 / Forge 1.20.1, Kilt on Fabric 1.20.1); exact MC versions only (no 1.21 or 1.20).
- Relevance weights are a heuristic tuned on fixtures, not on real search results.
- Sides depend on Modrinth metadata, which authors often leave as `optional`/`optional`: a mod
  marked so stays in a server pack. `interactive` and the web UI do not offer `--side` yet.
- With an empty cache, Modrinth's 300 requests/minute dominate big packs (≈ 50 s for 500 mods).
  The benchmark measures local processing only; no real-network benchmark exists.
- Conflicts (incompatible, pinned versions, duplicates) are reported, never resolved
  automatically.
- A dependency that only an excluded mod needed is dropped, but not its own transitive
  dependencies.
- Web UI: archives only (no folder upload), sessions in memory (lost on restart), English only.
- `plugin.yml` is read with a minimal YAML reader (top-level keys only).
- Other sources (GitHub Releases) only produce suggestions matched by file name; they never
  enter the migrated pack (no SHA-1/SHA-512 from GitHub). Not tested against the live GitHub API.
- npm publishing, GitHub Pages and the Marketplace are manual steps (see "Manual actions").

## Ideas for later

- Suggestions without a real link are still possible when names share a common word (e.g.
  "Simple Voice Chat" for "Enhanced Chat"): watch real reports before tightening further.
- `--upgrade-all` to also update mods that are already compatible.
- "Explain" mode per mod (full decision log), and a report diff between two analyses.
- UI translations; drag and drop of a whole instance folder (zipped in the browser).
- Export to other formats (packwiz, CurseForge manifest) for users of other launchers.

## Branches & PRs

At the user's request, every phase now has its own branch, named after its task and stacked on
the previous one, with its own draft PR whose base is the previous branch:

| Branch                        | Content    | PR                           |
| ----------------------------- | ---------- | ---------------------------- |
| `feat/modpack-migration-cli`  | phases 1–8 | NeyorDEV/ModShift#2 → `main` |
| `feat/offline-cache`          | phase 9    | NeyorDEV/ModShift#3 → #2     |
| `feat/curseforge-api`         | phase 10   | NeyorDEV/ModShift#4 → #3     |
| `feat/config-and-security`    | phase 11   | NeyorDEV/ModShift#5 → #4     |
| `chore/release-readiness`     | phase 12   | NeyorDEV/ModShift#6 → #5     |
| `feat/loader-registry`        | phase 13   | NeyorDEV/ModShift#7 → #6     |
| `feat/interactive-mode`       | phase 14   | NeyorDEV/ModShift#8 → #7     |
| `feat/web-ui`                 | phase 15   | NeyorDEV/ModShift#9 → #8     |
| `docs/finishing-touches`      | phase 16   | NeyorDEV/ModShift#10 → #9    |
| `feat/cross-loader-migration` | phase 17   | NeyorDEV/ModShift#11 → #10   |
| `feat/client-server-sides`    | phase 18   | NeyorDEV/ModShift#12 → #11   |
| `perf/concurrent-requests`    | phase 19   | NeyorDEV/ModShift#13 → #12   |
| `feat/source-plugins`         | phase 20   | NeyorDEV/ModShift#14 → #13   |
| `feat/github-action`          | phase 21   | NeyorDEV/ModShift#15 → #14   |
| `docs/vitepress-site`         | phase 22   | NeyorDEV/ModShift#16 → #15   |

- All of them were merged into `main` on 2026-10-20 (merge commits, in order).
- Since then, **one branch per fix from `main`, one PR into `main`, merged with a merge commit**
  once CI is green: NeyorDEV/ModShift#17 to NeyorDEV/ModShift#21 (first real run),
  NeyorDEV/ModShift#22 (release 0.1.0), NeyorDEV/ModShift#23 to NeyorDEV/ModShift#25 (second real
  run), NeyorDEV/ModShift#26 (release 0.1.1), NeyorDEV/ModShift#29 (features + release 0.2.0). Two PRs adding to the CHANGELOG's `Unreleased`
  conflict once the first is merged: merge `main` into the second and keep both entries.
- PR NeyorDEV/ModShift#1 (old branch `claude/great-galileo-gi0422`) is closed and superseded by
  #2.
- Commits are authored as `NeyorDEV <180453958+NeyorDEV@users.noreply.github.com>` (repo-local git
  config, unsigned), with no Claude trailer. All earlier commits were rewritten once to that
  author, at the user's explicit request.

## Manual actions for the maintainer

- Done: GitHub Pages enabled, merged branches deleted (including `claude/great-galileo-gi0422`),
  real runs (Fabric `.mrpack`, CurseForge export with a key), 0.1.0 published on npm.
- Done: 0.1.1 and 0.2.0 published on npm, tags `v0.1.1` and `v0.2.0` pushed, GitHub releases created.
- **Publishing a version**: after the release PR is merged, `git checkout main && git pull && git tag
vX.Y.Z && git push origin vX.Y.Z` (the `Release` workflow creates the GitHub release from the
  CHANGELOG), then `git checkout vX.Y.Z && npm ci && npm publish` (needs `npm login` and a 2FA
  code; a 404 on the `PUT` means not logged in), then `git checkout main` and check
  `npm view modshift version`.
- **Release procedure** for the next versions: entries go under `Unreleased` in each fix PR; the
  release PR moves them to `## [x.y.z] - date`, updates the compare links, runs
  `npm version x.y.z --no-git-tag-version`, updates `src/version.ts`, then `npm run build &&
npm run docs:cli`. The `Release` workflow checks the tag against `package.json`, and
  `test/releaseNotes.test.ts` checks that the current version has a CHANGELOG section.
- `npm publish` runs lint, typecheck and tests first (`prepublishOnly`): dev dependencies must be
  installed (`npm ci`, not `--omit=dev`), and the npm account needs 2FA.
- **Try the GitHub Action** on a test pull request (workflow example in `action/README.md`, with
  `permissions: pull-requests: write`). Publishing it on the **Marketplace** is optional and
  manual (it needs `action.yml` at the root of a dedicated public repository, or a release from
  this one: decide first).
- Optional: make the repository public (Settings → General → Danger Zone), then enable secret
  scanning and push protection; GitHub "About" description and topics.

## Next steps

**All phases (1–22) are merged and 0.2.0 is on npm.** Next:

1. Real runs still missing: a Forge or NeoForge pack (cross-loader, compatibility layers), the
   GitHub Action on a real pull request, the GitHub Releases source.
2. Then pick from "Ideas for later". Natural follow-ups:
   - `--side` in `interactive` and the web UI; the source registry in the web UI;
   - a `--no-compat-layers` CLI flag if users find the hints noisy;
   - downloading and hashing GitHub release assets on explicit request, so they could enter a
     `.mrpack` (today they are suggestions only);
   - move to VitePress 2 stable when it is released.

### Resuming in a local session

Everything is on `main` (no pending branch). On the maintainer's machine:
`cd ModShift && git checkout main && git pull && npm ci && npm run build`, then start Claude Code
there (`claude`, or a local session in the desktop app) and ask it to read `README.md`,
`PROGRESS.md` and `CONTRIBUTING.md`. A cloud session can be pulled locally with
`claude --teleport`. Locally, ModShift can reach the real Modrinth and CurseForge APIs, which
the cloud development environment cannot.

Pitfalls:

- `test/fixtures/modrinth/catalog.json` was generated by a throw-away script (not committed). Edit
  the JSON directly; keep IDs and hashes fake and hashes as hex of the right length (40 / 128), or
  the `.mrpack` validator rejects them.
- npm 10 crashes when resolving new dev dependencies from scratch (`edgesOut`). Use
  `npx -y npm@11 install -D <pkg>`; `npm ci` with npm 10 then works.
- Prettier formats `docs/` and `PROGRESS.md`: run `npx prettier --write .` before committing.
- The test CLI IO (`test/helpers/cli.ts`) uses a fake clock. A client built with the real clock
  but a no-op `sleep` busy-waits on rate-limit pauses (a test once took 37 s).
- The cloud development environment cannot reach Modrinth: real runs are done by the
  maintainer, whose output is the reference for real-world bugs.
- Placeholders in instructions (`<version>`, `X.Y.Z`) get copied as-is: give concrete values or
  say how to find them (Fabric loader versions: https://meta.fabricmc.net/v2/versions/loader).
- The maintainer's terminal is **Nushell** on Windows: Windows paths go in single quotes
  (`'C:\Users\…'`), environment variables are set with `$env.NAME = "…"`, and commands run from
  the project folder (`node dist/cli.js` resolves relative to it).
- Editing `README.md` (even on GitHub): run `npx prettier --write README.md && npm run
docs:pages` and commit the regenerated `docs/guide/` pages, or CI fails.
- Test hashes: before adding a version to `catalog.json` or a test catalog, check the hex prefix
  is unused (`grep -c '"c3c3c3' test/fixtures/modrinth/catalog.json`); collisions silently
  identify the wrong project.
- Alternatives need a similar name or two shared keywords; test descriptions ending in
  "(fixture)" share the word "fixture", so give realistic descriptions to projects a test relies
  on for (or against) a link.
- Site pages under `docs/guide/` are generated: edit the README and run `npm run docs:pages`
  (CI fails otherwise). VitePress interprets `{{ }}` in Markdown: the generator wraps such
  pages in `::: v-pre`.
- Search fixtures: the fake `/search` uses project-level `loaders` and `game_versions`, so a new
  project in `catalog.json` can change alternatives in other tests (snapshots). Check
  `npx vitest run -u` diffs before accepting them.
- In tests, `createIo({ prompter })` simulates a TTY; without `prompter`, `interactive` refuses.
  Commander calls `process.exit` on unknown options: in tests, call `runInteractive` directly to
  test those cases.

## Done in 0.2.0

- `analyze --fail-on <statuses>` (exit code 1, for CI).
- `migrate --loader-version latest` (Fabric/Quilt meta, NeoForge/Forge Maven; checked against the
  live services). NeoForge prefix rule: MC `1.A.B` → `A.B.`, MC `YY.N` → `YY.N.0.`.
- Resource packs and shaders of a `.mrpack` index are identified by hash and updated like mods;
  ones unknown to Modrinth are kept as-is and counted as "other files". Not covered by a test with
  an identified pack: add one to `catalog.json` (watch hash prefixes).
- The Action installs `modshift@<repo version>` from npm and builds from source only as a fallback.
  Not run on a real workflow yet.

## Known issues

None blocking.
