# Northvane: Logistics & Transportation Template

A multi-page, motion-heavy website template for a freight and logistics company, built with React 19, Vite, Tailwind CSS v4, GSAP and React Three Fiber.

"Northvane" is a fictional brand. All company details, people, figures, shipments and contact details in this template are sample content.

## Getting started

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start the development server |
| `npm run build`   | Create a production build    |
| `npm run preview` | Preview the production build |
| `npm run lint`    | Lint the project with Oxlint |

## Pages

| Route       | What's on it                                                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`         | Pinned video hero, transport modes, interactive 3D globe, horizontal "journey" story, scroll-scrubbed drive video, 3D container configurator, control-tower dashboard, industries, sustainability, testimonials |
| `/services` | Video hero, sticky media list of seven services, pinned four-step process, FAQ accordion                                                                                       |
| `/about`    | Statement hero, scroll-read manifesto, sticky-year timeline, 3D tilt value cards, careers collage                                                                               |
| `/track`    | Tracking search with zoomed route map, live progress and milestones. Demo IDs: `NV-48213`, `NV-77102`, `NV-30951`                                                              |
| `/contact`  | Four-step quote form with validation, offices with live local time and open/closed status                                                                                      |
| `*`         | "Lost in transit" 404                                                                                                                                                          |

## Project structure

```
src/
  components/   Shared UI: Header, Footer, Preloader, PageTransition, Cursor, Button, WorldMap, CtaBand, Primitives
  context/      TransitionContext: page transitions, preloader state and "page ready" signal
  data/         site.js (all copy and demo data) and land-points.json (world map dots)
  hooks/        useReveals (declarative scroll animations), useClock, useInView, useDocumentTitle
  lib/          gsap.js (plugin registration and eases) and scroll.js (Lenis smooth scroll)
  pages/        One file per route
  sections/     Page sections, grouped by page (home, services, about, track, contact)
  three/        3D scenes (Globe, ContainerScene), lazy-loaded
public/media/   Images (.webp) and videos (.mp4)
```

## Customising

- **Content:** nearly all text, numbers, offices, services and demo shipments live in `src/data/site.js`.
- **Colours and type:** design tokens (ink, steel, bone and signal-orange palettes, plus the fluid type scale) are defined with `@theme` in `src/index.css`. Fonts are Archivo (expanded, for headlines), Inter (body) and JetBrains Mono (labels), loaded through Fontsource in `src/main.jsx`.
- **Scroll animations:** inside a page that calls `useReveals(ref)`, add `data-split`, `data-reveal`, `data-img-reveal`, `data-parallax="0.3"` or `data-line` to an element. Use `data-split="hero"` for a headline that animates as soon as the page appears.
- **Links between pages:** use `TransitionLink` or `Button to="/route"` so navigation plays the shutter transition.
- **Forms and tracking are front-end only.** The quote form, newsletter and "notify me" form don't send anything, and tracking reads from `demoShipments`. Connect them to your own backend before going live.
- **Reduced motion:** when the visitor's system asks for reduced motion, smooth scrolling and video scrubbing are turned off, most pinned sequences become static layouts, and entrance animations are reduced to simple fades.

## Notes

- **Tailwind CSS** is loaded through `@tailwindcss/vite`; there is no `tailwind.config.js`.
- **GSAP** plugins (ScrollTrigger, SplitText, DrawSVG, MotionPath, Draggable, Inertia, CustomEase) are registered in `src/lib/gsap.js`. Import `gsap` and `useGSAP` from there, so animations are cleaned up automatically.
- **3D** (`three`, `@react-three/fiber`, `@react-three/drei`) is code-split and only loads when the globe or container section scrolls near the viewport.
- The `#nl-badge-frame { display: none; }` rule at the end of `src/index.css` is intentional and has been kept.

## Credits and licences

**Video and photography.** All footage comes from [Mixkit](https://mixkit.co) and was marked "Free" there at the time of download. The still images are frames taken from the same clips. Check the current [Mixkit licence](https://mixkit.co/license/) before you use them in production, and replace any you aren't sure about.

| File(s) in `public/media`                                  | Mixkit clip                                                          |
| ---------------------------------------------------------- | -------------------------------------------------------------------- |
| `video/hero`, `img/hero`, `img/j-arrival`                  | 4012: Cranes working on unloading dock                               |
| `video/ocean`, `img/ocean`, `img/j-port`, `img/cranes`     | 4450: Workers moving containers from a cargo ship                    |
| `video/air`, `img/air`                                     | 4204: Pink sunset seen from a plane window                           |
| `video/road`, `img/road`, `img/trucks-fog`                 | 1919: Trailers on a foggy road                                       |
| `video/rail`, `img/rail`                                   | 1594: Sunset over train tracks                                       |
| `video/warehouse`, `img/warehouse`, `img/j-hub`            | 4705: Young worker doing inventory                                   |
| `video/lastmile`, `img/lastmile`, `img/j-door`             | 31998: Man loading packages on dolly                                 |
| `video/network`, `img/network`, `img/interchange`          | 40917: Vehicular movement on the roads at a junction                 |
| `video/drive`, `img/drive`, `img/sustain`                  | 41389: Aerial view of a road that crosses through nature             |
| `img/j-collect`                                            | 1947: Aerial view of a factory                                       |
| `img/j-ocean`                                              | 4209: Empty cargo ship waiting at the port                           |
| `img/ind-auto`                                             | 34562: Two avenues with many cars traveling at night                 |
| `img/ind-pharma`                                           | 4750: Capsule packing machine in a factory                           |
| `img/ind-retail`                                           | 42137: Hands of two people sealing a package with tape               |
| `img/ind-energy`                                           | 4380: Towers and steam outlets of an industrial plant                |
| `img/ind-food`                                             | 10420: Fresh vegetables on a wooden board close up view              |
| `img/ind-tech`                                             | 50748: Computer screens display green text and matrix like scrolling |
| `img/port-sunset`                                          | 40076: Aerial tour of a port at sunset                               |
| `img/apron`                                                | 4003: Staff preparing passenger plane for take-off                   |
| `img/landing`                                              | 4007: Plane landing on the track in the airport                      |
| `img/bridge`                                               | 41540: Aerial travel above a highway in the city                     |
| `img/desert`                                               | 51792: Road that passes through the rugged relief of a desert        |
| `img/wing`                                                 | 3099: Looking at the sky from the window of an airplane              |
| `img/window`                                               | 4368: Sky through a plane window                                     |
| `img/courier`                                              | 31267: Parcel clerk placing boxes on a loading dolly                 |
| `img/loading`                                              | 31346: Courier worker preparing boxes on a loading truck             |
| `img/lab`                                                  | 4707: Scientist wearing masks and gloves in a laboratory             |

Some port and street footage shows third-party logos in the background, such as shipping-line names on containers. Review it against your own brand guidelines.

**Other assets**

- **Map data:** the world map and globe dots are generated from [Natural Earth](https://www.naturalearthdata.com) land data (public domain), via `world-atlas`.
- **Fonts:** Archivo, Inter and JetBrains Mono, all under the SIL Open Font License, served through Fontsource.
- **Icons:** [Lucide](https://lucide.dev) (ISC licence).
