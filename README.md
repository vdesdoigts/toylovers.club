# Toy Lovers

Toy Lovers publishes interviews with toy photographers from around the world, each illustrated with their own photos. The site is live at [www.toylovers.club](https://www.toylovers.club).

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and MDX. Components are documented in Storybook.

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Production build. Fails if an interview references a missing photo. |
| `npm run start` | Serves the production build. |
| `npm run lint` | ESLint. |
| `npx tsc --noEmit` | Type check. |
| `npm run storybook` | Component library on http://localhost:6006. |
| `npx vitest run` | Runs every Storybook story as a test in headless Chromium. |
| `npm run optimize-images` | Recompresses the photos in `public/lovers/`. |

## Project structure

```
src/data/                 One MDX file per interview
src/app/                  Routes: / (latest interview), /interviews, /interviews/[slug]
src/components/           Components, each with its Storybook story
src/components/mdx-components/   Components available inside an interview
src/lib/                  Reading interviews, SEO metadata, image dimensions
public/lovers/<name>/     Photos and videos, one folder per photographer
```

## Adding an interview

### 1. Add the photos

Put the photographer's photos in `public/lovers/<slug>/`. JPEG around 1080 px wide works well. Then run:

```bash
npm run optimize-images
```

The script goes through every photo in `public/lovers/`, replaces a file only when it gets at least 5 % smaller, and copies the originals to `backup-images/`, which git ignores. Each run overwrites the previous backups. Review the result with `git status` before committing.

Photos are referenced by their public path: `public/lovers/jane-doe/batman.jpg` is `/lovers/jane-doe/batman.jpg`.

### 2. Create the interview file

Create `src/data/<slug>.mdx`. The file name becomes the URL: `src/data/jane-doe.mdx` is published at `/interviews/jane-doe`.

Start with the front matter:

```mdx
---
title: "Jane Doe"
instagram: "jane_doe"
description: "Jane is a toy photographer based in Lyon. She shoots superhero figures outdoors."
quote: "A single photo should tell a whole story."
publishedAt: "2026-12-18"
covers:
  [
    { src: "/lovers/jane-doe/batman.jpg", alt: "Batman on a rooftop" },
    { src: "/lovers/jane-doe/joker.jpg", alt: "The Joker" },
  ]
---
```

| Field | Use |
| --- | --- |
| `title` | The photographer's name. Shown in the navigation bar, on `/interviews` and in page titles. |
| `instagram` | The account handle only: no `@`, no spaces, no URL. |
| `description` | One or two sentences, used for search engines and link previews. |
| `quote` | A quote from the interview. Stored but not displayed anywhere yet. |
| `publishedAt` | `YYYY-MM-DD`. Interviews are ordered by this date. |
| `covers` | At least one photo. The first is the link preview image and the thumbnail on `/interviews`. |

### 3. Write the content

Below the front matter, compose the interview with these components. No import is needed.

```mdx
<ArticleHeader
  title="Jane Doe"
  description={
    <p>
      Jane is a toy photographer based in Lyon. Find her on Instagram as{" "}
      <a href="https://www.instagram.com/jane_doe/">@jane_doe</a>.
    </p>
  }
/>

<ArticleSwiper
  copyright="Jane Doe"
  slides={[
    {
      id: "1",
      image: "/lovers/jane-doe/batman.jpg",
      title: "Batman",
      alt: "Batman on a rooftop",
    },
    {
      id: "2",
      image: "/lovers/jane-doe/joker.jpg",
      title: "The Joker",
      alt: "The Joker",
    },
  ]}
/>

<ArticleBody>

## Hi Jane, what led you into toy photography?

Regular Markdown works here: paragraphs, **bold**, and [links](https://example.com).

</ArticleBody>

<ArticleBlockquote
  quote="A single photo should tell a whole story."
  author="Jane Doe"
/>

<ArticleImage
  src="/lovers/jane-doe/batman.jpg"
  caption="Batman on a rooftop, shot at dusk"
/>
```

| Component | Props |
| --- | --- |
| `ArticleHeader` | `title`, `description` (text or JSX) |
| `ArticleBody` | Markdown or text as children. Leave a blank line after the opening tag and before the closing tag when using Markdown. |
| `ArticleBlockquote` | `quote`, `author` |
| `ArticleSwiper` | `slides`: list of `{ id, image, title, alt, description?, poster? }`; `copyright`. `image` can be a photo or an `.mp4`/`.webm` video, and `poster` is the still shown before a video plays. Only `alt` is shown to readers (as alt text); `title` and `description` are not displayed. |
| `ArticleImage` | `src`, `caption` (also used as alt text) |
| `ArticleMediasGrid` | `images`: list of `{ src, alt }`, shown three per row; `copyright` |
| `ArticleMediasShowcase` | `images`: list of `{ src, alt }`, shown side by side on a coloured band |
| `ArticleVideo` | `src` (an `.mp4` file), `caption` |

### 4. Check it

```bash
npm run build && npm run start
```

Open `/interviews/<slug>` and `/interviews`.

### What updates on its own

- The home page shows the interview with the most recent `publishedAt`.
- `/interviews`, the sitemap and the previous/next links in the navigation bar pick up the new file.
- Photo dimensions are read from the files at build time, so the page does not shift while photos load. The first photo of the interview loads first; the others load as the reader scrolls.

### Pitfalls

- A wrong photo path inside the content fails the build with `Input file is missing` and the path. Video paths, `poster` paths and `covers` after the first one are not checked: a typo there builds fine and shows a broken media.
- In the text of an interview, a bare `{` or a `<` followed by a letter or digit (such as `<3`) is read as code and fails the build. Write `\{` and `\<` instead.
- Inside component props, some JavaScript names are rejected for safety and fail the build: `process`, `module`, `global`, `require`, `fs`, `http`, `net` and similar. This applies to object keys too, so avoid `{ process: "..." }`.

## Deployment

The site is deployed on Vercel, and each pull request gets a preview deployment. Photos are served as plain `<img>` files from `public/`, without Vercel's image optimizer, so their weight is whatever is committed.
