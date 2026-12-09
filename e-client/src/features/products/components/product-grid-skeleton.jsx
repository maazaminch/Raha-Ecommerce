export default function ProductGridSkeleton({
  count = 10,
  sections = 1,
  cover = false,
  heading = false,
}) {
  return (
    <div role="status" aria-label="Loading products" className="space-y-8">
      <span className="sr-only">Loading products</span>

      {heading && (
        <div
          aria-hidden="true"
          className="shimmer h-7 w-56 rounded-md"
        />
      )}

      {Array.from({ length: sections }, (_, sectionIndex) => (
        <section key={sectionIndex} aria-hidden="true" className="space-y-6">
          {cover && <div className="shimmer h-72 rounded-xl sm:h-96" />}

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: count }, (_, productIndex) => (
              <div key={productIndex} className="min-w-0">
                <div className="shimmer aspect-[4/5] rounded-lg" />
                <div className="shimmer mt-3 h-4 w-3/4 rounded" />
                <div className="shimmer mt-2 h-4 w-1/3 rounded" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
