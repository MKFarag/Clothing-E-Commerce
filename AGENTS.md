You are building a FRONTEND-ONLY DEMO of an Arabic e-commerce site for casual women's clothing & accessories (girls 14-20). The demo will be shown to a client to agree on design and price. No backend exists yet; a .NET API will replace the mock layer later.

STACK: React + Vite + TypeScript + Tailwind CSS + React Router. No other UI libraries unless asked.

RULES
- Arabic only, RTL everywhere (<html lang="ar" dir="rtl">). No English text visible to users. Use Arabic-Indic or Western digits consistently (pick Arabic-Indic for prices, e.g. ٤٥٠ ج.م).
- Brand name is the placeholder "xxxxx" — keep it in ONE constant (src/config/brand.ts).
- Design tokens (Tailwind theme): cream #F6F1EA (bg), ink #161413 (text/buttons), blush #EBD3D0 (accent), muted #5E5651, line #DDD3C8, footer text #CFC6BC. Headings: "Noto Serif Arabic". Body: "IBM Plex Sans Arabic". Style: Editorial Minimal — big whitespace, sharp type, black pill buttons, no gradients, no emojis, icons as inline SVG.
- ALL data access goes through src/api/* (never import mock data directly in components). Each api function is async and mirrors a future REST endpoint, so the mock can be swapped for real HTTP by changing one folder.
- Persist mock state in localStorage so orders/products survive refresh.
- No magic strings: roles, order statuses, payment methods are enums/constants in src/constants.
- Small components, feature folders (src/features/<name>), no duplicated code, no unused code.
- Accessible: real <button>/<a>, labels on inputs and icon buttons, touch targets >= 44px.
- Responsive (mobile-first). Phone width must work.
- Images: use placeholder blocks (tinted divs with a label) via one <ImagePlaceholder/> component, so real photos can be dropped in later.
- Do NOT add features not requested. Do NOT refactor finished phases unless a bug requires it.
- After each phase: run `npm run build`, fix errors, then summarize what was done in 5 lines max.