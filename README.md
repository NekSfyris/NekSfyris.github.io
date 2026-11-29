# neksfyris.github.io

The portfolio site of Nektarios Sfyris, built with [Astro](https://astro.build) and published by GitHub Actions to GitHub Pages.

## One-time setup

1. Copy every file in this folder into your `NekSfyris.github.io` repository (keep `.github/`, it is hidden on some systems), then commit and push.
2. In the repository, go to **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**.
3. The **Actions** tab shows the build. About a minute later the site is live at https://neksfyris.github.io

## Things to fill in

Open `src/site.config.ts` and add:
- `email`: your public contact email. Until it is set, the contact section shows a dashed blank and the buttons scroll to it.
- `linkedin`: your LinkedIn URL (optional).

## Adding or editing a project article

Each project is one Markdown file in `src/content/projects/`. To add one:
1. Copy an existing file, rename it (the file name becomes the URL, e.g. `hybrid-visual-slam.md` gives `/projects/hybrid-visual-slam/`).
2. Edit the block between the `---` lines: title, a one-line summary (also used by Google), area, stack, context, repo, order (its position on the home page) and the cover image.
3. Put images and videos in `public/media/<project-name>/` and reference them as `/media/<project-name>/file.webp`.
4. Commit and push: the site rebuilds by itself.

Tips: keep videos short MP4s under about 5 MB each, and images as WebP or JPG around 1600 px wide.

## Working on it locally (optional)

```
npm install
npm run dev      # http://localhost:4321
npm run build    # writes the finished site to dist/
```

## SEO already built in

Page titles and descriptions, canonical URLs, Open Graph and Twitter preview cards (`public/og.png`), schema.org data (Person, ProfessionalService, WebSite, TechArticle, BreadcrumbList), an automatic `sitemap-index.xml`, `robots.txt` open to search and AI crawlers, self-hosted fonts and lazy-loaded media.
