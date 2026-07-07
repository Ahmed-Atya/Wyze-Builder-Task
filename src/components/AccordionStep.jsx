import { useDispatch, useSelector } from 'react-redux';
import { setExpandedStep, goToStep } from '../store/builderSlice';
import { stepSelectedCount } from '../utils/pricing';
import { Icon } from './Icons';
import ProductCard from './ProductCard';

function ChevronDown({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function AccordionStep({ step, index, totalSteps, nextStepId }) {
  const dispatch = useDispatch();
  const expandedStepId = useSelector((state) => state.builder.expandedStepId);
  const selections = useSelector((state) => state.builder.selections);
  const isOpen = expandedStepId === step.id;
  const selectedCount = stepSelectedCount(step, selections);
  const exclusiveGroup = step.singleSelect ? step.products.map((p) => p.id) : [];

  const gridColsClass =
    step.id === 'cameras'
      ? 'sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2'
      : 'sm:grid-cols-2';

  return (
    <div className={`border-b border-gray-200 ${isOpen ? 'bg-panel/60' : 'bg-white'}`}>
      <button
        type="button"
        onClick={() => dispatch(setExpandedStep(step.id))}
        className="w-full text-left px-4 sm:px-6 py-4"
      >
        <div className="text-[11px] font-semibold tracking-wide text-gray-400 mb-1">
          STEP {index + 1} OF {totalSteps}
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Icon name={step.icon} className="w-5 h-5 text-gray-900 shrink-0" />
            <span className="text-lg font-semibold text-gray-900 truncate">
              {step.title}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-brand font-medium shrink-0">
            <span className="text-sm">{selectedCount} selected</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </div>
      </button>

      {isOpen && (
        <div className="px-4 sm:px-6 pb-6">
          <div className={`grid grid-cols-1 ${gridColsClass} gap-4`}>
            {step.products.map((product) => (
              <ProductCard key={product.id} product={product} exclusiveGroup={exclusiveGroup} />
            ))}
          </div>

          {step.nextLabel && nextStepId && (
            <button
              type="button"
              onClick={() => dispatch(goToStep(nextStepId))}
              className="mt-5 inline-flex items-center rounded-lg border-2 border-brand px-4 py-2.5 text-sm font-semibold text-brand hover:bg-brand-light transition-colors"
            >
              {step.nextLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
