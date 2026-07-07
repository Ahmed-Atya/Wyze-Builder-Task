import productData from '../data/products.json';

export function getStepById(stepId) {
  return productData.steps.find((s) => s.id === stepId);
}

export function getProductById(productId) {
  for (const step of productData.steps) {
    const found = step.products.find((p) => p.id === productId);
    if (found) return { product: found, step };
  }
  return null;
}

function activeVariantKeys(product, entry) {
  if (!product.variants || product.variants.length === 0) return ['default'];
  return product.variants.map((v) => v.id);
}

/** Total selected quantity (summed across all variants) for one product. */
export function productTotalQuantity(product, entry) {
  if (!entry) return 0;
  return Object.values(entry.quantities).reduce((sum, q) => sum + (q || 0), 0);
}

/** Number of distinct products in a step with at least 1 unit selected. */
export function stepSelectedCount(step, selections) {
  return step.products.reduce((count, product) => {
    const entry = selections[product.id];
    return productTotalQuantity(product, entry) > 0 ? count + 1 : count;
  }, 0);
}

/**
 * Builds the flat list of review-panel line items: one line per
 * product+variant combination that currently has quantity > 0.
 */
export function buildReviewLines(selections) {
  const lines = [];
  productData.steps.forEach((step) => {
    step.products.forEach((product) => {
      const entry = selections[product.id];
      if (!entry) return;
      const keys = activeVariantKeys(product, entry);
      keys.forEach((key) => {
        const qty = entry.quantities[key] || 0;
        if (qty <= 0) return;
        const variant = product.variants?.find((v) => v.id === key) || null;
        lines.push({
          productId: product.id,
          variantId: variant ? variant.id : null,
          category: step.category,
          stepId: step.id,
          name: product.name,
          nameAccent: product.nameAccent,
          icon: product.icon,
          quantity: qty,
          unitPrice: product.unitPrice,
          compareAtPrice: product.compareAtPrice,
          priceLabelOverride: product.priceLabelOverride,
          billingSuffix: product.billingSuffix,
          lineTotal: product.unitPrice * qty,
          lineCompareTotal: product.compareAtPrice ? product.compareAtPrice * qty : null,
          minQuantity: product.minQuantity ?? 0,
          maxQuantity: product.maxQuantity ?? 99,
          stepperDisabled: Boolean(product.stepperDisabled),
        });
      });
    });
  });
  return lines;
}

/** Groups review lines by category, preserving step order. */
export function groupLinesByCategory(lines) {
  const order = productData.steps.map((s) => s.category);
  const groups = {};
  lines.forEach((line) => {
    if (!groups[line.category]) groups[line.category] = [];
    groups[line.category].push(line);
  });
  return order
    .filter((cat) => groups[cat] && groups[cat].length)
    .map((cat) => ({ category: cat, lines: groups[cat] }));
}

/**
 * Computes the order total. Recurring items (billingSuffix, e.g. "/mo" plans)
 * are shown on their own line but excluded from the one-time cart total.
 */
export function computeTotals(lines) {
  const oneTime = lines.filter((l) => !l.billingSuffix);
  const subtotal = oneTime.reduce((sum, l) => sum + l.lineTotal, 0);
  const compareSubtotal = oneTime.reduce(
    (sum, l) => sum + (l.lineCompareTotal ?? l.lineTotal),
    0
  );
  const shipping = productData.plan.shipping;
  const total = subtotal + shipping.price;
  const compareTotal = compareSubtotal + shipping.compareAtPrice;
  const savings = Math.max(0, compareTotal - total);

  const planLine = lines.find((l) => l.billingSuffix);
  const monthly = planLine ? planLine.unitPrice : 0;

  return {
    subtotal,
    compareSubtotal,
    shipping,
    total,
    compareTotal,
    savings,
    monthly,
  };
}

export function currency(value) {
  const n = Number(value ?? 0);
  return `$${n.toFixed(2)}`;
}

export default productData;
