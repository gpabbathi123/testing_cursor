import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <p className="text-6xl font-black">404</p>
      <h1 className="mt-2 text-3xl font-black">That page is not on the rail.</h1>
      <Link href="/" className="btn mt-6">
        Home
      </Link>
    </div>
  );
}
