# Demo Data — Carry Lab

All names, prices and copy are fictional. Do not replace them with client data.

| Product | Price | Options | Setup note |
|---------|-------|---------|------------|
| Custom Messenger | $160 | Material: Canvas / Leather; Colour: Sand / Navy / Black; Size: S / M / L | Create a reasonable subset of variants. |
| Custom Pouch | $48 | Colour: Sand / Navy; Size: S / M | Smaller option set. |
| Custom Tote | $98 | Material: Canvas / Leather; Colour: Sand / Black | Two option groups. |

## Variant resolution

The controller compares the selected option values with each variant's
`options` array in the same order. It does not parse the variant title. If no
variant matches, the page reports that the combination is unavailable and
disables the add button. This is the correct outcome: Shopify does not allow the
storefront to create new variant combinations.

## Store setup

1. Create a development store with a neutral name.
2. Install a free theme (for example Dawn) or use a theme copy.
3. Copy the module files into the theme.
4. Create the fictional products or content above.
5. Preview with `shopify theme dev`.
6. Capture screenshots only after the confidentiality review.
