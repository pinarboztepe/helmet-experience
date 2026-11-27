# VANTA Helmets

**Anatomy of a Helmet** is a planned cinematic, scroll-driven motorcycle helmet product experience. The helmet will rotate, separate to reveal its components and engineering, and reassemble as the visitor scrolls. The initial release establishes the site architecture and a static landing page.

## Stack

- Next.js App Router, React, TypeScript, Tailwind CSS, and ESLint
- Three.js and its TypeScript definitions, React Three Fiber, and Drei for future 3D scenes
- GSAP, its React integration, and Lenis for future motion and scroll coordination

## Local development

Use Node.js 20.9 or later with npm.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Compile the production site |
| `npm run start` | Serve the production build |

## Project structure

| Path | Purpose |
| --- | --- |
| `src/app` | App Router routes, root layout, metadata, and global styles |
| `src/components/layout` | Shared site chrome |
| `src/components/sections` | Page sections, starting with the landing hero |
| `src/components/three` | React Three Fiber scenes and model components |
| `src/components/animations` | Motion and scroll coordination |
| `src/components/ui` | Reusable interface primitives |
| `src/hooks` | Shared React hooks |
| `src/lib` | Shared utilities and integrations |
| `src/types` | Shared TypeScript types |
| `src/data` | Product content and scene data |
| `public/models`, `public/textures`, `public/images`, `public/fonts` | Static assets with verified usage rights |

Keep browser-dependent scenes and animation code in focused client components as the experience grows. Keep environment files and secrets out of Git.
