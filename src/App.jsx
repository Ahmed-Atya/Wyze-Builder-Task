import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import productData from './data/products.json';
import { loadSavedState } from './store/builderSlice';
import { loadSavedSystem } from './utils/persistence';
import AccordionStep from './components/AccordionStep';
import ReviewPanel from './components/ReviewPanel';

export default function App() {
  const dispatch = useDispatch();
  const [restoredToast, setRestoredToast] = useState(false);

  useEffect(() => {
    const saved = loadSavedSystem();
    if (saved) {
      dispatch(loadSavedState(saved));
      setRestoredToast(true);
      const t = setTimeout(() => setRestoredToast(false), 3000);
      return () => clearTimeout(t);
    }
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-white">
      <header className="px-4 sm:px-6 py-8 sm:py-10 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900">
          {productData.plan.title}
        </h1>
      </header>

      {restoredToast && (
        <div className="mx-4 sm:mx-6 mb-4 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-medium px-4 py-2 text-center">
          Welcome back &mdash; your saved system has been restored.
        </div>
      )}

      <main className="max-w-[1400px] mx-auto px-0 lg:px-6 pb-16">
        <div className="flex flex-col lg:flex-row lg:items-start gap-0 lg:gap-6">
          <div className="flex-1 min-w-0 border-t border-gray-200 lg:rounded-2xl lg:border lg:overflow-hidden">
            {productData.steps.map((step, index) => (
              <AccordionStep
                key={step.id}
                step={step}
                index={index}
                totalSteps={productData.steps.length}
                nextStepId={productData.steps[index + 1]?.id}
              />
            ))}
          </div>

          <div className="w-full lg:w-[420px] shrink-0 px-4 sm:px-6 lg:px-0 pt-6 lg:pt-0">
            <div className="lg:sticky lg:top-6">
              <ReviewPanel productData={productData} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
