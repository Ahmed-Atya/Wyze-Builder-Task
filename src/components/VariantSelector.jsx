export default function VariantSelector({ variants, selectedVariantId, onSelect }) {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {variants.map((variant) => {
        const isActive = variant.id === selectedVariantId;
        return (
          <button
            key={variant.id}
            type="button"
            onClick={() => onSelect(variant.id)}
            aria-pressed={isActive}
            className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
              isActive
                ? 'border-brand text-gray-900 bg-brand-light'
                : 'border-gray-300 text-gray-700 bg-white hover:border-gray-400'
            }`}
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
              style={{ backgroundColor: variant.swatch }}
            />
            {variant.label}
          </button>
        );
      })}
    </div>
  );
}
