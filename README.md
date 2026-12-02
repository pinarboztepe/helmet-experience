# VANTA / 01

VANTA / 01 is an interactive 3D concept motorcycle helmet experience. Scroll to open the visor, explore the helmet’s construction, and watch the parts come back together.

**[Open the live demo →](https://vanta.pinarboztepe.com/)**

## The experience

- **Scroll-driven chapters.** The Reveal, Anatomy, Engineering, and Reassembly move the helmet from an assembled pose into an exploded view. Callouts follow the separated parts as the scene moves.
- **Collection configurator.** Inspect the helmet from different angles, switch between four finishes, and choose a size.
- **Demo Shopping Bag.** Add a finish and size, adjust quantities, or remove a variant. The bag is saved in browser storage and restored after reload. There is no checkout.

## Architecture

The home page renders `HelmetExperience` for the scroll-driven chapters and `ProductConfigurator` for the Collection and Shopping Bag.

```mermaid
flowchart LR
    Scroll["Page scroll"] --> Timeline["ScrollTrigger timeline"]
    Timeline --> Pose["Helmet pose"]
    Pose --> Scene["HelmetScene"]

    Variant["Finish + size"] -->|Add to bag| Bag["Shopping Bag"]
    Bag -->|Save| Storage["localStorage"]
    Storage -->|Restore on reload| Bag
```

A prerendered helmet image is visible while the interactive view starts. It fades when the first 3D frame is ready and stays visible as the fallback when WebGL is unavailable or the scene fails to load. The Collection also has a static preview for each finish.

## Engineering decisions

**Defer the offscreen Collection poster.** The above-the-fold hero poster is preloaded. The Collection poster uses Next.js image lazy loading, which lets the browser defer its request until the image is near the viewport. The Collection’s 3D canvas also waits for its preview to enter the viewport.

**Keep keyboard focus inside the Shopping Bag.** The bag opens as a native modal dialog. Tab and Shift+Tab wrap between the first and last enabled controls, so disabled quantity buttons stay out of the focus cycle. In an empty bag, focus stays on Close. Escape closes the dialog and returns focus to the View bag button.

## Local development

The package declares Node.js **20.9.0 or later**. Local release verification and GitHub Actions used **Node.js 22**.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To serve the production build locally, stop the dev server and run `npm run build` followed by `npm run start`.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Check TypeScript types |
| `npm test` | Run Shopping Bag unit tests |
| `npm run test:integration` | Test configurator and bag behavior in jsdom |
| `npx playwright install chromium` | Install the browser for local end-to-end tests |
| `npm run test:e2e` | Run Chromium Shopping Bag tests. Playwright starts the dev server or reuses one on port 3000. |

The [CI workflow](.github/workflows/ci.yml) runs on Ubuntu and installs Chromium and its system dependencies with `npx playwright install --with-deps chromium`. The [Playwright configuration](playwright.config.ts) uses reduced motion and disables WebGL for the bag tests.

## Stack and deployment

Next.js App Router, React, and TypeScript power the site, with Tailwind CSS and CSS Modules for styling. Three.js, React Three Fiber, and Drei render the helmet. GSAP ScrollTrigger and Lenis coordinate the scroll-driven scene.

A [multi-stage Docker build](Dockerfile) compiles the app and packages the production output, dependencies, and public assets. [Docker Compose](compose.yaml) runs the Next.js server as a non-root user behind Nginx, with Let’s Encrypt TLS for the public site.

## Credits

The source asset is [Motorcycle Helmet by vinish.dev](https://vinish.dev/free-3d-models/helmets), licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The original GLB is preserved. VANTA adds its own interactive presentation, including material finishes, hidden decals, visor and exploded-part animation, and poster images rendered from the adapted scene. See the [live Credits page](https://vanta.pinarboztepe.com/credits) and [model notes](public/models/README.md).
