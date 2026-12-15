# Carry Lab — Product Configurator Page

> Fictional, clean-room Shopify demo. No client code, copy, assets, names,
> domains or commercial data are included. The visual system is original; only
> the interaction pattern is inspired by the reference storefront.

A made-to-order product page for a bag studio. Customers choose material, colour and size, and the configurator resolves the matching variant, price, image and availability before adding to cart.

## Problem

Configurable bags create many variants, and a standard dropdown stack makes the relationship between choices and price hard to see. The storefront needs a clear, step-by-step selection that reports unavailable combinations.

## Solution

A dark, editorial configurator: a bold campaign column beside a purchase card,
followed by numbered features, specs and an "in the box" panel. The component
uses native radio groups, live price and media updates, variant resolution by
option position, and a sticky purchase bar. The palette is charcoal and amber.

## Features

- Live variant resolution by option position, not variant title.
- Price, compare-at price and media update on selection.
- Colour values render as swatches; material and size as text controls.
- Unavailable combinations disable the add button with a clear message.
- Native radio inputs with visible labels and keyboard support.
- Quantity selector and Cart AJAX add-to-cart.
- Sticky purchase bar that appears when the primary add button leaves view.
- Alternate product template included.

## Technologies

- Shopify Liquid and section schema
- Online Store 2.0 blocks and JSON templates (where applicable)
- CSS custom properties, Grid and Flexbox
- Vanilla JavaScript and Web Components
- Shopify Cart AJAX API (product and bundle demos)
- Shopify Admin GraphQL and REST APIs, signed webhooks (integration kit)
- Shopify CLI and Theme Check

## Repository contents

```text
demo-carry-lab/
├─ .gitignore
├─ .theme-check.yml
├─ LICENSE
├─ assets/product-configurator.css
├─ assets/product-configurator.js
├─ docs/demo-data.md
├─ docs/screenshots/README.md
├─ docs/variant-resolution.md
├─ locales/en.default.json
├─ sections/product-configurator.liquid
├─ templates/product.configurator.json
```

## Installation

1. Copy `sections/product-configurator.liquid` into your theme's `sections/` folder.
2. Copy `assets/` into your theme's `assets/` folder.
3. Copy `templates/product.configurator.json` into your theme's `templates/` folder.
4. In Shopify admin, open a product and set its theme template to **configurator**.
5. Alternatively, add the section to an existing product template and hide the theme's default product section so the buy box is not duplicated.

## Demo content

| Product | Price | Options | Setup note |
|---------|-------|---------|------------|
| Custom Messenger | $160 | Material: Canvas / Leather; Colour: Sand / Navy / Black; Size: S / M / L | Create a reasonable subset of variants. |
| Custom Pouch | $48 | Colour: Sand / Navy; Size: S / M | Smaller option set. |
| Custom Tote | $98 | Material: Canvas / Leather; Colour: Sand / Black | Two option groups. |

- Create products with two or three option groups in the order shown above.
- Not every combination needs to exist; the configurator demonstrates the unavailable state with the combinations you omit.
- Assign the `product.configurator` template to the demo products.
- Option order matters: the controller compares the selected values in the same order as the product options.

See [`docs/demo-data.md`](./docs/demo-data.md) for the complete setup.

## Testing on a real development store

```bash
# 1. Authenticate the Shopify CLI
shopify auth login

# 2. Create or choose a development store, then pull a theme
shopify theme pull --store your-store.myshopify.com --path ./theme

# 3. Copy this repository's sections, assets, snippets, blocks and templates
#    into ./theme, then preview:
shopify theme dev --store your-store.myshopify.com --path ./theme

# 4. Validate the theme
shopify theme check --path ./theme
```

The repository itself is a module, not a complete theme, so `shopify theme dev`
must run against a theme checkout that contains a layout and templates.
`shopify theme check` can run in the repository directly.

## Live preview

[Open the product page preview on the development store](https://test-dev-fbkmpaiv.myshopify.com/products/custom-messenger?preview_theme_id=146251415615) — the storefront is password-protected; request access to view the preview.

---

## Screenshots

Capture on the neutral development store. Do not show client names, domains,
accounts or customer data.

| State | What to show | Status |
|-------|--------------|--------|
| Configurator, default | First option combination | pending |
| Configurator, changed | New price, image and availability | pending |
| Unavailable combination | Disabled add button and message | pending |
| Mobile configurator | Stacked options and price | pending |

The full capture and privacy checklist is in
[`docs/screenshots/README.md`](./docs/screenshots/README.md).

## Team contributions

- Liquid and schema: _to complete_
- CSS and responsive implementation: _to complete_
- JavaScript and interaction: _to complete_
- Accessibility and QA: _to complete_
- Documentation and demo data: _to complete_

## Results

No client metrics are claimed. Measure this module on a neutral development
store and record the URL, date, device profile and commit:

- Add-to-cart rate for configurable products.
- Unavailable-combination rate.
- Time to first add-to-cart.
- JavaScript error rate in production.

## Accessibility notes

- Options are native radios inside labels; arrow keys move within a group.
- Quantity input has a visible label and `inputmode="numeric"`.
- Status messages use `role="status"`.
- Targets are at least 44px tall.

## Confidentiality

- No client names, domains, logos, product photos, copy or commercial data.
- No client theme code or configuration.
- No customer, order or analytics data.
- All brands, products, prices and testimonials are fictional.

## License

MIT. See [`LICENSE`](./LICENSE).
