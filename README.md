# Owoidoho Ukoh — Portfolio

An interactive "desktop OS" portfolio: draggable widgets, a dock, project folders, case studies, an AI "Ask me anything" section and a Calendly booking popup. Designed by Owoidoho and built with OpenCode and Claude.

Built with Vite, React, TypeScript and Tailwind. Hosted on Vercel.

## Run it locally

```bash
npm install
npm run dev
```

To try the "Ask me anything" section locally, copy `.env.example` to `.env.local` and add your Anthropic API key. Never commit `.env.local`.

## Project layout

```
api/            Vercel function behind "Ask me anything" (api/ask.ts)
content/        All site copy and data (edit these to change the site)
  case-studies/   Full case studies in Markdown
public/assets/  Images, logos, music and photos served by the site
src/            React app: components, sections, pages, styles
docs/           Specs and the build prompts used to make the site
AGENTS.md       Rules for AI coding agents working on this project
TODO.md         Open items and missing assets
vercel.json     Vercel settings (function files, page routing)
```

## Deploy

Pushing to the `main` branch on GitHub redeploys the site on Vercel. In Vercel, set the `ANTHROPIC_API_KEY` environment variable for the AI section.
