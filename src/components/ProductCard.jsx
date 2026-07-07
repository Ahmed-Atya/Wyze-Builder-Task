import { useDispatch, useSelector } from 'react-redux';
import { selectVariant, setQuantity } from '../store/builderSlice';
import QuantityStepper from './QuantityStepper';
import VariantSelector from './VariantSelector';
import { ProductThumb } from './Icons';
import { currency } from '../utils/pricing';

export default function ProductCard({ product, exclusiveGroup = [] }) {
  const dispatch = useDispatch();
  const entry = useSelector((state) => state.builder.selections[product.id]);

  if (!entry) return null;

  const hasVariants = Boolean(product.variants && product.variants.length);
  const activeKey = hasVariants ? entry.selectedVariantId : 'default';
  const quantity = entry.quantities[activeKey] || 0;
  const isSelected = quantity > 0;
  const min = product.minQuantity ?? 0;
  const max = product.maxQuantity ?? 99;

  const handleQuantityChange = (nextQty) => {
    dispatch(
      setQuantity({
        productId: product.id,
        variantKey: activeKey,
        quantity: nextQty,
        min,
        max,
        exclusiveGroup,
      })
    );
  };

  const handleVariantSelect = (variantId) => {
    dispatch(selectVariant({ productId: product.id, variantId }));
  };

  return (
    <div
      className={`relative flex flex-col gap-3 rounded-xl border bg-white p-4 transition-colors ${
        isSelected ? 'border-brand ring-1 ring-brand' : 'border-gray-200'
      }`}
    >
      {product.badge && (
        <span className="absolute left-3 top-3 rounded-md bg-brand px-2 py-1 text-[11px] font-semibold text-white">
          {product.badge}
        </span>
      )}

      <div className="flex gap-3">
        <ProductThumb name={product.icon} className="w-20 h-20" />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 leading-snug">
            {product.name}
          </h3>
          <p className="mt-1 text-xs text-gray-500 leading-snug">{product.description}</p>
          {product.learnMoreUrl && (
            <a
              href={product.learnMoreUrl}
              onClick={(e) => e.preventDefault()}
              className="mt-1 inline-block text-xs font-medium text-brand underline underline-offset-2"
            >
              Learn More
            </a>
          )}
        </div>
      </div>

      {hasVariants && (
        <VariantSelector
          variants={product.variants}
          selectedVariantId={entry.selectedVariantId}
          onSelect={handleVariantSelect}
        />
      )}

      <div className="mt-1 flex items-center justify-between">
        <QuantityStepper
          quantity={quantity}
          min={min}
          max={max}
          disabled={Boolean(product.stepperDisabled)}
          onChange={handleQuantityChange}
        />
        <div className="text-right leading-tight">
          {product.compareAtPrice ? (
            <div className="text-xs text-red-500 line-through">
              {currency(product.compareAtPrice)}
              {product.billingSuffix || ''}
            </div>
          ) : null}
          <div className="text-sm font-semibold text-gray-900">
            {product.priceLabelOverride ?? currency(product.unitPrice)}
            {!product.priceLabelOverride ? product.billingSuffix || '' : ''}
          </div>
        </div>
      </div>
    </div>
  );
}
