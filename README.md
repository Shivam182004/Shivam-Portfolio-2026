# My Tech Universe

A one-page interactive portfolio: a small 3D robot developer in the middle, with the sections orbiting around it as floating buttons. Next.js (App Router), Tailwind CSS v4, Framer Motion and React Three Fiber.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Make it yours

Everything personal is in [`lib/content.ts`](./lib/content.ts): name, links, projects, skills, GitHub card, about text, and journey. Search for `TODO` to find placeholder values.

- **Journey:** update the `journey` entries with your story and current roles.
- **Community photos:** add images to `public/community/` and set `src` on each item in `moments`. Without `src`, a generated illustration is shown.
- **Contact form:** set `NEXT_PUBLIC_FORM_ENDPOINT` (Formspree, Getform, …) to POST the form. Without it, submitting opens the visitor's mail app with the message prefilled.
- **Colours / fonts:** `app/globals.css` (`@theme`) and `app/layout.tsx`.
- **Orbit stickers:** change the `hubStickers` mapping in `components/Orbit.tsx` to use other stickers from `trazo-stickers`.

## How it's built

| Piece | File |
| --- | --- |
| Page orchestration, hero, reactions | `components/Universe.tsx` |
| Orbit (drag, hover, pause) and mobile row | `components/Orbit.tsx` |
| Popup / bottom sheet, focus handling | `components/Popup.tsx` |
| Popup placement and hub shift | `lib/placement.ts` |
| Mascot (primitives only, no model files) | `components/mascot/Mascot3D.tsx` |

Three.js is loaded lazily after first paint, so the headline renders immediately with a flat SVG stand-in.

## Behaviour notes

- Desktop: floating glass popups beside the clicked icon; the mascot and orbit slide aside so they stay visible.
- Tablet / mobile: bottom sheets (drag the handle down to dismiss). Below 768px the orbit becomes a horizontally scrolling row.
- Esc, outside click, or the close button dismiss. Focus moves into the popup and returns to the icon on close.
- `prefers-reduced-motion`: no auto-orbit, bobbing, breathing, cursor-follow or twinkle; popups fade instead of springing.
