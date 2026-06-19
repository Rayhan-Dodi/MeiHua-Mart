import { clsx } from 'clsx';

export default function Spinner({ size = 'md', className }) {
  const sizes = { sm:'w-4 h-4 border-2', md:'w-8 h-8 border-2', lg:'w-12 h-12 border-3' };
  return (
    <div className={clsx('rounded-full border-brand-dark3 border-t-brand-red animate-spin', sizes[size], className)}/>
  );
}

export function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <Spinner size="lg"/>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card">
      <div className="skeleton h-36 w-full rounded-lg mb-3"/>
      <div className="skeleton h-3 w-3/4 mb-2"/>
      <div className="skeleton h-3 w-1/2 mb-3"/>
      <div className="skeleton h-5 w-1/3 mb-2"/>
      <div className="skeleton h-3 w-full"/>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i}/>)}
    </div>
  );
}
