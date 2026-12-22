export default function Loading() {
  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8" aria-busy="true" aria-live="polite">
      <div className="skeleton h-64 rounded-[1.4rem]" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="skeleton h-72 rounded-[1.4rem]" />
        ))}
      </div>
    </div>
  );
}
