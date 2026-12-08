# Logistics & Transportation Template

Built with React, Vite, Tailwind CSS v4 and GSAP.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

| Command           | Description                      |
| ----------------- | -------------------------------- |
| `npm run dev`     | Start the development server     |
| `npm run build`   | Create a production build        |
| `npm run preview` | Preview the production build     |
| `npm run lint`    | Lint the project with Oxlint     |

## Notes

- **Tailwind CSS** is loaded through `@tailwindcss/vite`. Add theme customizations with `@theme` in `src/index.css`; no `tailwind.config.js` is needed.
- **GSAP** plugins are registered in `src/lib/gsap.js`. Import `gsap`, `ScrollTrigger` and `useGSAP` from that file, and use `useGSAP` in components so animations are cleaned up automatically.
