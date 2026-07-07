export default function QuantityStepper({
  quantity,
  min = 0,
  max = 99,
  disabled = false,
  onChange,
  size = 'md',
}) {
  const dims = size === 'sm' ? 'w-6 h-6 text-sm' : 'w-7 h-7 text-base';
  const gap = size === 'sm' ? 'gap-2' : 'gap-3';

  const dec = () => onChange(Math.max(min, quantity - 1));
  const inc = () => onChange(Math.min(max, quantity + 1));

  return (
    <div className={`flex items-center ${gap}`}>
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || quantity <= min}
        onClick={dec}
        className={`${dims} flex items-center justify-center rounded-md border border-gray-300 text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:border-gray-400 hover:enabled:bg-gray-50 transition-colors`}
      >
        &minus;
      </button>
      <span className="min-w-[1ch] text-center font-medium tabular-nums">{quantity}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || quantity >= max}
        onClick={inc}
        className={`${dims} flex items-center justify-center rounded-md border border-gray-300 text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:border-gray-400 hover:enabled:bg-gray-50 transition-colors`}
      >
        +
      </button>
    </div>
  );
}
