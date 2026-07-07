import { useDispatch, useSelector } from 'react-redux';
import { setQuantity, markSaved } from '../store/builderSlice';
import { saveSystem } from '../utils/persistence';
import {
  buildReviewLines,
  groupLinesByCategory,
  computeTotals,
  currency,
  getProductById,
} from '../utils/pricing';
import QuantityStepper from './QuantityStepper';
import { ProductThumb } from './Icons';

function GuaranteeBadge() {
  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full text-brand" fill="currentColor">
        <path d="M50 2l6 8 9-4 4 9 9 2-1 10 8 5-5 8 5 8-8 5 1 10-9 2-4 9-9-4-6 8-6-8-9 4-4-9-9-2 1-10-8-5 5-8-5-8 8-5-1-10 9-2 4-9 9 4z" />
      </svg>
      <div className="relative z-10 text-center text-white leading-tight px-3">
        <div className="text-[10px] font-bold">100%</div>
        <div className="text-[9px] font-medium">Wyze<br />satisfaction<br />guarantee</div>
      </div>
    </div>
  );
}

export default function ReviewPanel({ productData }) {
  const dispatch = useDispatch();
  const selections = useSelector((state) => state.builder.selections);

  const lines = buildReviewLines(selections);
  const groups = groupLinesByCategory(lines);
  const totals = computeTotals(lines);

  const handleLineQuantityChange = (line, nextQty) => {
    const found = getProductById(line.productId);
    const exclusiveGroup =
      found?.step?.singleSelect && found.step.products.length
        ? found.step.products.map((p) => p.id)
        : [];
    dispatch(
      setQuantity({
        productId: line.productId,
        variantKey: line.variantId || 'default',
        quantity: nextQty,
        min: line.minQuantity,
        max: line.maxQuantity,
        exclusiveGroup,
      })
    );
  };

  const handleSave = () => {
    saveSystem({
      expandedStepId: undefined,
      selections,
      savedAt: Date.now(),
    });
    dispatch(markSaved(Date.now()));
  };

  return (
    <div className="bg-panel rounded-2xl p-5 sm:p-6">
      <div className="text-[11px] font-semibold tracking-wide text-gray-400 mb-2 hidden lg:block">
        REVIEW
      </div>
      <h2 className="text-2xl font-bold text-gray-900">{productData.plan.reviewTitle}</h2>
      <p className="mt-2 text-sm text-gray-500 leading-relaxed">
        {productData.plan.reviewSubtitle}
      </p>

      <div className="mt-4 border-t border-gray-200/70" />

      <div className="mt-4 space-y-5">
        {groups.map((group) => (
          <div key={group.category}>
            <div className="text-[11px] font-semibold tracking-wide text-gray-400 mb-3">
              {group.category === 'Plan' ? 'HOME MONITORING PLAN' : group.category.toUpperCase()}
            </div>
            <div className="space-y-4">
              {group.lines.map((line) =>
                group.category === 'Plan' ? (
                  <div key={`${line.productId}-${line.variantId}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductThumb name={line.icon} className="w-9 h-9" />
                      <span className="text-sm font-semibold text-gray-900 truncate">
                        {line.name.replace(line.nameAccent, '').trim()}{' '}
                        {line.nameAccent && (
                          <span className="text-brand">{line.nameAccent}</span>
                        )}
                      </span>
                    </div>
                    <div className="text-right leading-tight shrink-0">
                      {line.compareAtPrice ? (
                        <div className="text-xs text-gray-400 line-through">
                          {currency(line.compareAtPrice)}
                          {line.billingSuffix}
                        </div>
                      ) : null}
                      <div className="text-sm font-semibold text-brand">
                        {currency(line.unitPrice)}
                        {line.billingSuffix}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    key={`${line.productId}-${line.variantId}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <ProductThumb name={line.icon} className="w-9 h-9" />
                      <span className="text-sm font-medium text-gray-900 truncate">
                        {line.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <QuantityStepper
                        size="sm"
                        quantity={line.quantity}
                        min={line.minQuantity}
                        max={line.maxQuantity}
                        disabled={line.stepperDisabled}
                        onChange={(q) => handleLineQuantityChange(line, q)}
                      />
                      <div className="text-right leading-tight w-16">
                        {line.lineCompareTotal && line.lineCompareTotal !== line.lineTotal ? (
                          <div className="text-xs text-gray-400 line-through">
                            {currency(line.lineCompareTotal)}
                          </div>
                        ) : null}
                        <div className="text-sm font-semibold text-brand">
                          {line.priceLabelOverride ?? currency(line.lineTotal)}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        ))}

        <div className="border-t border-gray-200/70" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ProductThumb name="mount" className="w-9 h-9" tone="light" />
            <span className="text-sm font-medium text-gray-900">
              {productData.plan.shipping.label}
            </span>
          </div>
          <div className="text-right leading-tight">
            <div className="text-xs text-gray-400 line-through">
              {currency(productData.plan.shipping.compareAtPrice)}
            </div>
            <div className="text-sm font-semibold text-brand">
              {productData.plan.shipping.price === 0
                ? 'FREE'
                : currency(productData.plan.shipping.price)}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <GuaranteeBadge />
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-gray-900">{productData.plan.guarantee.title}</div>
            <p className="text-sm text-gray-500 mt-1 leading-snug">
              {productData.plan.guarantee.body}
            </p>
          </div>
        </div>

        <div className="flex items-start justify-between gap-3">
          {totals.monthly > 0 && (
            <span className="rounded-md bg-brand px-2.5 py-1 text-xs font-semibold text-white whitespace-nowrap">
              {productData.plan.financingPrefix} {currency(totals.monthly * 1.92)}
              {productData.plan.financingSuffix}
            </span>
          )}
          <div className="ml-auto text-right leading-tight">
            {totals.savings > 0 && (
              <div className="text-sm text-gray-400 line-through">{currency(totals.compareTotal)}</div>
            )}
            <div className="text-2xl font-bold text-gray-900">{currency(totals.total)}</div>
          </div>
        </div>

        {totals.savings > 0 && (
          <p className="text-sm font-medium text-emerald-600">
            Congrats! You&apos;re saving {currency(totals.savings)} on your security bundle!
          </p>
        )}

        <button
          type="button"
          onClick={() => alert('Order submitted!')}
          className="w-full rounded-xl bg-brand hover:bg-brand-dark transition-colors py-3.5 text-white font-semibold"
        >
          Checkout
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="w-full text-center text-sm font-medium text-gray-700 underline underline-offset-2"
        >
          Save my system for later
        </button>
      </div>
    </div>
  );
}
