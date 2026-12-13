/**
 * <product-configurator>
 *
 * Resolves Shopify variants from option radios, updates price/media and adds
 * the selection to the cart through the Cart AJAX API.
 */
class ProductConfigurator extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;

    this.form = this.querySelector('[data-config-form]');
    this.variantInput = this.querySelector('[data-config-variant-id]');
    this.priceCurrent = Array.from(this.querySelectorAll('[data-config-price-current]'));
    this.priceCompare = Array.from(this.querySelectorAll('[data-config-price-compare]'));
    this.saveBadge = Array.from(this.querySelectorAll('[data-config-save]'));
    this.sku = this.querySelector('[data-config-sku]');
    this.availability = this.querySelector('[data-config-availability]');
    this.selectedSummary = Array.from(this.querySelectorAll('[data-config-selected]'));
    this.addButton = Array.from(this.querySelectorAll('[data-config-add]'));
    this.addText = Array.from(this.querySelectorAll('[data-config-add-text]'));
    this.status = this.querySelector('[data-config-status]');
    this.stickyBar = this.querySelector('[data-config-sticky]');
    this.image = this.querySelector('.configurator__image');
    this.options = Array.from(this.querySelectorAll('[data-config-option]'));
    this.optionLabels = Array.from(this.querySelectorAll('[data-config-option-value]'));
    this.qtyInput = this.querySelector('[data-config-qty]');
    this.hiddenQuantity = this.querySelector('[data-config-hidden-quantity]');
    this.resetButton = this.querySelector('[data-config-reset]');
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const variantsNode = this.querySelector('[data-config-variants]');
    if (!variantsNode) return;

    try {
      this.variants = JSON.parse(variantsNode.textContent);
      const mediaNode = this.querySelector('[data-config-media]');
      const variantMediaNode = this.querySelector('[data-config-variant-media]');
      this.mediaMap = mediaNode ? JSON.parse(mediaNode.textContent) : {};
      this.variantMedia = variantMediaNode ? JSON.parse(variantMediaNode.textContent) : {};
    } catch (error) {
      console.error('[product-configurator] Invalid JSON', error);
      return;
    }

    this.moneyFormatter = new Intl.NumberFormat(document.documentElement.lang || 'en', {
      style: 'currency',
      currency: window.Shopify?.currency?.active || 'USD',
    });

    this.bindOptions();
    this.bindQuantity();
    this.bindForm();
    this.bindReset();
    this.applyVariantFromUrl();
    this.sync({ updateUrl: false });
    this.observeSticky();

    this.initialized = true;
  }

  getSelectedOptions() {
    const selected = [];
    this.options.forEach((input) => {
      if (!input.checked) return;
      selected[Number(input.dataset.optionPosition) - 1] = input.value;
    });
    return selected;
  }

  getVariant() {
    if (this.options.length === 0) {
      const currentId = Number(this.variantInput?.value);
      return this.variants.find((variant) => variant.id === currentId) || this.variants[0];
    }

    const selected = this.getSelectedOptions();
    return this.variants.find(
      (variant) =>
        variant.options.length === selected.length &&
        variant.options.every((option, index) => option === selected[index])
    );
  }

  bindOptions() {
    this.options.forEach((input) => {
      input.addEventListener('change', () => this.sync({ updateUrl: true }));
    });
  }

  bindQuantity() {
    const minus = this.querySelector('[data-config-qty-minus]');
    const plus = this.querySelector('[data-config-qty-plus]');

    const setQuantity = (value) => {
      if (!this.qtyInput) return;
      const next = Math.min(99, Math.max(1, Number(value) || 1));
      this.qtyInput.value = next;
      if (this.hiddenQuantity) this.hiddenQuantity.value = next;
    };

    minus?.addEventListener('click', () => setQuantity(Number(this.qtyInput?.value) - 1));
    plus?.addEventListener('click', () => setQuantity(Number(this.qtyInput?.value) + 1));
    this.qtyInput?.addEventListener('change', () => setQuantity(this.qtyInput.value));
    this.qtyInput?.addEventListener('input', () => {
      if (this.hiddenQuantity) this.hiddenQuantity.value = this.qtyInput.value;
    });
  }

  bindReset() {
    this.resetButton?.addEventListener('click', () => {
      const variant = this.variants.find((item) => item.available) || this.variants[0];
      if (!variant) return;
      this.selectVariant(variant);
      this.sync({ updateUrl: true });
      this.setStatus('');
    });
  }

  observeSticky() {
    if (!this.stickyBar || !('IntersectionObserver' in window)) return;
    const primary = this.querySelector('[data-config-add]');
    if (!primary) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        this.stickyBar.classList.toggle('is-visible', !entry.isIntersecting);
      },
      { threshold: 0 }
    );

    observer.observe(primary);
    this.stickyObserver = observer;
  }

  bindForm() {
    if (!this.form) return;

    this.form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!this.addButton.length || this.addButton.every((button) => button.disabled)) return;

      this.setBusy(true);
      this.setStatus('Adding to cart…');

      try {
        const response = await fetch(this.form.action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(this.form),
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.description || data.message || 'Could not add this product.');
        }

        this.setStatus('Added to cart.');
        await this.refreshCart();
      } catch (error) {
        this.setStatus(error.message || 'Something went wrong. Please try again.');
      } finally {
        this.setBusy(false);
      }
    });
  }

  applyVariantFromUrl() {
    const requestedId = new URLSearchParams(window.location.search).get('variant');
    if (!requestedId) return;

    const variant = this.variants.find((item) => String(item.id) === requestedId);
    if (variant) this.selectVariant(variant);
  }

  selectVariant(variant) {
    if (this.options.length === 0) {
      if (this.variantInput) this.variantInput.value = variant.id;
      return;
    }

    this.options.forEach((input) => {
      const position = Number(input.dataset.optionPosition);
      input.checked = input.value === variant.options[position - 1];
    });
  }

  sync({ updateUrl = false } = {}) {
    const variant = this.getVariant();

    this.updateOptionLabels();
    this.updateOptionAvailability();

    if (!variant) {
      this.setUnavailable();
      return;
    }

    this.setAvailableState(variant);
    this.updateMedia(variant);
    if (updateUrl) this.updateUrl(variant.id);
  }

  updateOptionLabels() {
    this.optionLabels.forEach((label) => {
      const position = label.dataset.configOptionValue;
      const input = this.options.find(
        (option) => option.checked && option.dataset.optionPosition === position
      );
      if (input) label.textContent = input.value;
    });
  }

  updateOptionAvailability() {
    if (this.options.length === 0) return;

    this.options.forEach((input) => {
      const position = Number(input.dataset.optionPosition) - 1;

      const exists = this.variants.some(
        (variant) => variant.options[position] === input.value
      );

      input.disabled = !exists;
      input.closest('label')?.classList.toggle('is-unavailable', !exists);
    });
  }

  setAvailableState(variant) {
    if (this.variantInput) this.variantInput.value = variant.id;
    this.priceCurrent.forEach((node) => {
      node.textContent = this.formatMoney(variant.price);
    });

    const compareAt = variant.compare_at_price;
    const hasCompare = compareAt && compareAt > variant.price;

    this.priceCompare.forEach((node) => {
      node.hidden = !hasCompare;
      node.textContent = hasCompare ? this.formatMoney(compareAt) : '';
    });

    this.saveBadge.forEach((node) => {
      node.hidden = !hasCompare;
      node.textContent = hasCompare ? `Save ${this.formatMoney(compareAt - variant.price)}` : '';
    });

    if (this.sku) this.sku.textContent = variant.sku || '—';
    if (this.availability) this.availability.textContent = variant.available ? 'In stock' : 'Unavailable';
    this.selectedSummary.forEach((node) => {
      node.textContent = variant.title;
    });

    this.setButtonsAvailable(variant);
    this.setStatus('');
  }

  setButtonsAvailable(variant) {
    this.addButton.forEach((button) => {
      button.disabled = !variant.available;
    });
    this.addText.forEach((node) => {
      node.textContent = variant.available ? 'Add to cart' : 'Sold out';
    });
  }

  setUnavailable() {
    this.addButton.forEach((button) => {
      button.disabled = true;
    });
    this.addText.forEach((node) => {
      node.textContent = 'Unavailable';
    });
    if (this.availability) this.availability.textContent = 'Unavailable';
    this.selectedSummary.forEach((node) => {
      node.textContent = 'No matching variant';
    });
    this.priceCompare.forEach((node) => {
      node.hidden = true;
    });
    this.saveBadge.forEach((node) => {
      node.hidden = true;
    });
    this.setStatus('This combination is unavailable. Please choose another option.');
  }

  updateMedia(variant) {
    if (!this.image) return;
    const mediaId = this.variantMedia?.[variant.id];
    const media = mediaId ? this.mediaMap?.[mediaId] : null;
    if (!media) return;

    this.image.removeAttribute('srcset');
    this.image.src = media.src;
    this.image.alt = media.alt;
  }

  updateUrl(variantId) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variantId);
      window.history.replaceState({}, '', url);
    } catch (error) {
      // Ignore restricted history environments.
    }
  }

  setBusy(isBusy) {
    if (!this.addButton.length) return;
    this.addButton.forEach((button) => {
      button.setAttribute('aria-busy', String(isBusy));
    });

    if (isBusy) {
      this.addButton.forEach((button) => {
        button.disabled = true;
      });
      this.addText.forEach((node) => {
        node.textContent = 'Adding…';
      });
    } else {
      const variant = this.getVariant();
      this.addButton.forEach((button) => {
        button.disabled = !variant?.available;
      });
      this.addText.forEach((node) => {
        node.textContent = variant?.available ? 'Add to cart' : 'Sold out';
      });
    }
  }

  setStatus(message) {
    if (this.status) this.status.textContent = message;
  }

  async refreshCart() {
    try {
      const response = await fetch('/cart.js', { headers: { Accept: 'application/json' } });
      const cart = await response.json();

      document.querySelectorAll('[data-cart-count]').forEach((element) => {
        element.textContent = cart.item_count;
      });

      this.dispatchEvent(new CustomEvent('cart:updated', { bubbles: true, detail: { cart } }));
    } catch (error) {
      console.warn('[product-configurator] Could not refresh cart', error);
    }
  }

  formatMoney(cents) {
    return this.moneyFormatter.format(cents / 100);
  }
}

if (!customElements.get('product-configurator')) {
  customElements.define('product-configurator', ProductConfigurator);
}
