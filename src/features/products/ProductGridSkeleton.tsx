export function ProductGridSkeleton({
  count = 4,
  className = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      aria-label="جاري تحميل المنتجات"
      className={`grid gap-4 sm:gap-6 ${className}`}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex flex-col gap-3 animate-pulse">
          <div className="aspect-[3/4] w-full bg-line/45" />
          <div className="h-4 w-2/3 bg-line/45 rounded" />
          <div className="h-4 w-1/3 bg-line/45 rounded" />
        </div>
      ))}
    </div>
  );
}
