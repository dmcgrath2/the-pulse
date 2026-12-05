# The Pulse: website

The website for *The Pulse*, a medical journal at Vassar. It's built with [Astro](https://astro.build) and hosted on Netlify. Content is edited in the browser at `/admin`.

## How it fits together

```
Your friend edits at  yoursite/admin  ─┐
                                       ├─► GitHub (stores every file) ─► Netlify rebuilds the site (~1 min)
You edit with Claude Code, then push  ─┘
```

Both of you are editing the same files. Editing a piece in `/admin` changes a Markdown file in `src/content/`. Claude Code can edit that same file. Once a change reaches GitHub, Netlify publishes it automatically.

## What's where

| You want to change… | Where it lives |
|---|---|
| A review, flash piece, issue, About or Submit page | `/admin`, or `src/content/` |
| Uploaded artwork | `public/uploads/` |
| Colours and fonts | `src/styles/global.css` |
| Article text styling | `src/styles/prose.css` |
| Page layouts | `src/pages/` |
| Header and footer | `src/components/SiteHeader.astro`, `SiteFooter.astro` |
| Editor fields | `public/admin/config.yml` (keep in step with `src/content.config.ts`) |
| The original Claude Design file, for reference | `_design-reference/` (open `index.html`) |

## Rules the site follows

- **The newest issue is the current issue.** Whichever issue has the highest number appears on the home page.
- **Featured review:** tick "Featured on the home page" on one review per issue. If none is ticked, the first review is used.
- **Flash order** comes from "Position in the issue" (1, 2, 3…).
- **No art yet?** Leave the artwork empty. The site shows a striped placeholder with the artist's name.
- **Read time** is calculated from the word count unless you type one in.
- **Sections in a review:** start each one with a *Heading 2*. They're numbered automatically ("01 —") and listed in the contents sidebar.
- **Drafts:** tick "Hide from the site" to keep a piece off the live site.

All current pieces are **sample content** taken from the design. Replace or delete them before launch.

---

## One-time setup: put it online

You need a GitHub account and a Netlify account. Both are free.

1. **Put the code on GitHub.** Create an empty repository (for example `the-pulse`), then in this folder run:
   ```bash
   git init && git add . && git commit -m "First version of The Pulse site"
   git branch -M main
   git remote add origin https://github.com/dmcgrath2/the-pulse.git
   git push -u origin main
   ```
   (Or ask Claude Code to do it.)
2. **Connect Netlify.** In Netlify, choose *Add new site → Import an existing project → GitHub*, then pick the repository. The build settings come from `netlify.toml`, so just click **Deploy**.
3. **Point the editor at your repository.** In `public/admin/config.yml`, change `repo: YOUR-GITHUB-NAME/the-pulse` to your real repository. Also replace `site_url`, and `site` in `astro.config.mjs`, with your Netlify address. Push the change.
4. **Turn on editor login.** The editor signs in with GitHub through Netlify:
   - In GitHub, go to *Settings → Developer settings → OAuth Apps → New OAuth App*. Set the **Homepage URL** to your site, and the **Authorization callback URL** to `https://api.netlify.com/auth/done`. Create it, then copy the Client ID and generate a Client Secret.
   - In Netlify, open your site, then *Site configuration → Access & security → OAuth → Install provider → GitHub*, and paste both values.
5. **Give your friend access.** In the GitHub repository, go to *Settings → Collaborators* and invite their GitHub account. They then open `https://your-site.netlify.app/admin/`, click **Login with GitHub**, and can start editing.

## Day to day

**Your friend:** go to `/admin`, edit or add a piece, and click **Publish**. The live site updates about a minute later.

**You (with Claude Code):** before you start, run `git pull` (or ask Claude to) so you have your friend's latest edits. Make your changes, then commit and push. If you skip the pull, you can end up with conflicting versions of a file.

Want a review step before anything goes live? Uncomment `publish_mode: editorial_workflow` in `public/admin/config.yml`. Pieces then move through Draft → In review → Ready.

## Running it on your computer

```bash
npm install
npm run dev          # site at http://localhost:4321
```

To try the editor locally without GitHub, run `npm run cms` in a second terminal, then open http://localhost:4321/admin/. Changes are saved straight to the files in `src/content/`.
