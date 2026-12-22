import { Link } from "react-router-dom";

export default function PageNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="font-heading text-3xl font-bold">Page not found</h1>
      <Link to="/" className="underline">Go home</Link>
    </div>
  );
}
