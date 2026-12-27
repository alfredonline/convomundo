import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page py-20 text-center">
      <h1 className="text-3xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-muted">This page does not exist, or the topic has been removed.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/topics" className="btn btn-primary">
          Browse conversation topics
        </Link>
        <Link href="/" className="btn btn-secondary">
          Go to the homepage
        </Link>
      </div>
    </div>
  );
}
