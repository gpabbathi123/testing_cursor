"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-3xl font-black">The page failed to load.</h1>
      <button className="btn mt-6" type="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
