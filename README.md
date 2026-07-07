# Wyze Security System Builder

A two-column product configurator (accordion builder + live review/checkout panel)
built with **React 19 + Redux Toolkit + Tailwind CSS**, matching the provided Figma.

## Run it

Requires Node 18+.

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

Production build:

```bash
npm run build
npm run preview
```

## Stack

- **React + Vite** - app shell / build tooling
- **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`) - single `builder` slice holds
  accordion state (which step is open) and every product's selection state
  (active variant + a per-variant quantity map)
- **Tailwind CSS** - all styling
- No backend: product data lives in `src/data/products.json` (the bonus API
  integration was not implemented - see Tradeoffs).

## How the data drives the UI

Everything renders from `src/data/products.json`:

- `plan` - page-level copy (hero heading, review panel copy, shipping row,
  guarantee badge copy, financing label).
- `steps[]` - the 4 accordion steps in order, each with an icon key, a
  category name (used to group the review panel), an optional `nextLabel`,
  and a `products[]` array.
- Each **product** carries everything a `ProductCard` needs to render itself
  generically: `badge`, `description`, `learnMoreUrl`, `variants[]`
  (optional), `unitPrice` / `compareAtPrice`, `defaultQuantity`, and optional
  flags like `stepperDisabled` / `minQuantity` / `maxQuantity` (used for the
  required, non-removable Sense Hub) and `singleSelect` at the step level
  (used for the Plan step, which behaves like a radio group).

No component hardcodes a specific product - adding a new product/step is a
JSON edit only.

## State model

```js
selections: {
  [productId]: {
    selectedVariantId: 'white' | null,
    quantities: { [variantId | 'default']: number }
  }
}
```

- Each variant keeps its **own** quantity bucket, so switching the active
  color on a card never loses another color's count.
- The product card's stepper always reads/writes
  `quantities[selectedVariantId]`.
- The review panel iterates every variant bucket with `qty > 0` across every
  product, so a product with two colors picked shows as two separate lines.
- The Plan step's products share an `exclusiveGroup`; setting any one of them
  above 0 zeroes out its siblings, giving radio-button behavior with the same
  quantity-based data model as everything else.

## Persistence ("Save my system for later")

`Save my system for later` serializes `{ expandedStepId, selections, savedAt }`
to `localStorage`. On load, `App` checks for a saved payload and, if present,
dispatches it into the store (with a small "Welcome back" confirmation),
fully restoring quantities, active variants, and the open accordion step.

## Fidelity / responsiveness notes

- Desktop layout mirrors the Figma: sticky 2-column layout, cards, steppers,
  badges, chip-based variant selector, struck-through pricing, savings
  callout, and guarantee badge.
- Below `lg`, the layout collapses to a single column with the review panel
  stacked beneath the builder (per the mobile reference frame), and the
  camera-card grid drops from 2 columns to 1.

## Decisions & tradeoffs

- **Product imagery:** the Figma uses real Wyze product photography, which
  is copyrighted. Rather than reproduce those photos, each product renders a
  simple original line-icon inside a neutral thumbnail frame
  (`src/components/Icons.jsx`). Swapping in real product images later is a
  one-line change per product in the JSON (add an `image` URL and render an
  `<img>` instead of `<ProductThumb>`).
- **Pricing consistency:** a couple of numbers in the source screenshots
  aren't internally consistent (e.g. a camera card's displayed price doesn't
  always equal `unit price x quantity` shown in the review panel for the
  same product). Since quantities must recalculate live, I normalized every
  product to a single `unitPrice` / `compareAtPrice`, and both the card and
  the review line are computed from that (`unitPrice * quantity` for the
  review line). This keeps the math always correct as quantities change, at
  the cost of not pixel-matching every static number in the mock exactly.
- **Sensors / accessories steps:** the Figma only shows steps 2-4 collapsed,
  so their card contents aren't fully specified. I extrapolated a couple of
  plausible extra products for each (e.g. a contact sensor, a leak sensor, an
  extended warranty) so those steps aren't just the two pre-seeded items.
  The pre-seeded items' quantities/prices match the review panel in the
  design exactly.
- **Financing line:** the "as low as $X/mo" figure is a simple placeholder
  calculation (not a real financing/APR integration).
- **Checkout button:** shows a placeholder confirmation (`alert`) as called
  out in the brief - no real checkout flow.
- **Backend bonus:** not implemented; data is a static local JSON file.

## Project structure

```
src/
  data/products.json       # all product/step/copy data
  store/
    store.js               # Redux store
    builderSlice.js         # accordion + selection/quantity state
  utils/
    pricing.js              # selectors: review lines, grouping, totals
    persistence.js          # localStorage read/write
  components/
    Icons.jsx               # icon set + neutral product thumbnail
    QuantityStepper.jsx
    VariantSelector.jsx
    ProductCard.jsx
    AccordionStep.jsx
    ReviewPanel.jsx
  App.jsx
  main.jsx
```

## Publishing to GitHub

```bash
git init
git add .
git commit -m "Wyze security system builder"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```
