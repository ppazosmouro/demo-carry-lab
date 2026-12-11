# Variant Resolution Notes

## Data

The section serializes `product.variants`:

```json
[
  {
    "id": 111,
    "title": "Sand / M",
    "options": ["Sand", "M"],
    "price": 4800,
    "compare_at_price": null,
    "available": true,
    "sku": "DEMO-SAND-M"
  }
]
```

Options are ordered by the product's option positions (1..n).

## Algorithm

1. Read the checked radio for each option position.
2. Build an array indexed by position.
3. Find the variant whose `options` array matches exactly.
4. If found, update the UI. If not, show the unavailable state.

```js
const selected = [];
options.forEach((input) => {
  if (input.checked) selected[Number(input.dataset.optionPosition) - 1] = input.value;
});

const variant = variants.find(
  (item) =>
    item.options.length === selected.length &&
    item.options.every((option, index) => option === selected[index])
);
```

This is intentionally stricter than comparing a joined title. It handles renamed
variants and option values that contain `/` or `-`.

## Unavailable combinations

Shopify only stores combinations that the merchant created. Selecting a
combination that does not exist must:

- disable the add button;
- show a clear message;
- keep the previous price visible or mark it as unavailable;
- not update the URL to a non-existent variant.

The demo displays "This combination is unavailable. Please choose another
option." and does not change the URL.

## URL synchronization

On change, the controller writes `?variant=<id>` with `history.replaceState`. On
load, `applyVariantFromUrl()` selects the matching variant. This supports sharing a
link and back/forward navigation without a full reload.

## Cart payload

The form posts `id` (variant ID) and `quantity`. The hidden `id` is updated on every
valid variant change. The visible quantity input and the hidden quantity input are
kept in sync by `bindQuantity()`.

## Test matrix

| Case | Expected |
|------|----------|
| Default load | First available variant selected |
| Load `?variant=111` | Variant 111 selected, price/media updated |
| Load `?variant=999999` | Default variant remains |
| Change option to valid combination | Price, media, URL update |
| Change option to invalid combination | Add disabled, message shown |
| Reset | First available variant selected |
| Quantity 0 / negative | Clamped to 1 |
| Quantity 100 | Clamped to 99 |
| Add to cart | Success status and cart count update |
| Network error | Error message, button restored |

## Extending

- Add a `selling_plan` hidden input if the product uses subscriptions.
- Add line-item properties for engraving or gift notes.
- Emit a `variant:changed` event for analytics.
- Replace `Intl.NumberFormat` with the theme's `formatMoney` for exact parity.
