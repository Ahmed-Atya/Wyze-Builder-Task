import { createSlice } from '@reduxjs/toolkit';
import productData from '../data/products.json';

function variantKey(product, variantId) {
  if (!product.variants || product.variants.length === 0) return 'default';
  return variantId || product.defaultVariantId || product.variants[0].id;
}

function buildInitialSelections() {
  const selections = {};
  productData.steps.forEach((step) => {
    step.products.forEach((product) => {
      const hasVariants = Boolean(product.variants && product.variants.length);
      const initialVariantId = hasVariants
        ? product.defaultVariantId || product.variants[0].id
        : null;
      const quantities = {};
      const key = hasVariants ? initialVariantId : 'default';
      quantities[key] = product.defaultQuantity || 0;
      selections[product.id] = {
        selectedVariantId: initialVariantId,
        quantities,
      };
    });
  });
  return selections;
}

const initialState = {
  expandedStepId: productData.steps[0]?.id ?? null,
  selections: buildInitialSelections(),
  savedAt: null,
};

const builderSlice = createSlice({
  name: 'builder',
  initialState,
  reducers: {
    setExpandedStep(state, action) {
      const stepId = action.payload;
      // toggle: clicking the already-open step collapses it
      state.expandedStepId = state.expandedStepId === stepId ? null : stepId;
    },
    goToStep(state, action) {
      state.expandedStepId = action.payload;
    },
    selectVariant(state, action) {
      const { productId, variantId } = action.payload;
      const entry = state.selections[productId];
      if (!entry) return;
      entry.selectedVariantId = variantId;
      if (!(variantId in entry.quantities)) {
        entry.quantities[variantId] = 0;
      }
    },
    setQuantity(state, action) {
      const {
        productId,
        variantKey: keyOverride,
        quantity,
        min = 0,
        max = 99,
        exclusiveGroup = [],
      } = action.payload;
      const entry = state.selections[productId];
      if (!entry) return;
      const key = keyOverride || entry.selectedVariantId || 'default';
      const clamped = Math.max(min, Math.min(max, quantity));
      entry.quantities[key] = clamped;

      // single-select groups (e.g. plans): choosing one zeroes out siblings
      if (clamped > 0 && exclusiveGroup.length) {
        exclusiveGroup.forEach((siblingId) => {
          if (siblingId === productId) return;
          const sibling = state.selections[siblingId];
          if (!sibling) return;
          Object.keys(sibling.quantities).forEach((k) => {
            sibling.quantities[k] = 0;
          });
        });
      }
    },
    loadSavedState(state, action) {
      const payload = action.payload;
      if (!payload) return;
      state.expandedStepId = payload.expandedStepId ?? state.expandedStepId;
      state.selections = payload.selections ?? state.selections;
      state.savedAt = payload.savedAt ?? null;
    },
    markSaved(state, action) {
      state.savedAt = action.payload;
    },
  },
});

export const {
  setExpandedStep,
  goToStep,
  selectVariant,
  setQuantity,
  loadSavedState,
  markSaved,
} = builderSlice.actions;

export { variantKey };
export default builderSlice.reducer;
