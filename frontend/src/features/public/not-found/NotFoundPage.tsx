
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Home, SearchX } from "lucide-react";
import { usePageTitle } from '../../../utils/usePageTitle';

function NotFoundPage() {
  usePageTitle("Page Not Found");
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-4 py-12">
      <div className="w-full max-w-lg text-center">
        {/* Illustration */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <SearchX className="h-10 w-10" aria-hidden="true" />
        </div>

        {/* Error code */}
        <p className="text-7xl font-extrabold tracking-tight text-brand">
          404
        </p>

        {/* Heading */}
        <h1 className="mt-4 text-2xl font-bold text-fg sm:text-3xl">
          Page Not Found
        </h1>

        {/* Description */}
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-fg-muted sm:text-base">
          Sorry, we couldn't find the page you're looking for.
          It may have been moved, deleted, or the URL might be incorrect.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#C31C2A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#A31C28] focus:outline-none focus:ring-2 focus:ring-[#C31C2A] focus:ring-offset-2"
           >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-card px-5 py-3 text-sm font-semibold text-fg transition hover:bg-hover focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Go Back
          </button>
        </div>

        {/* Branding */}
        <p className="mt-10 text-xs font-medium tracking-wider text-fg-muted">
          GRAB 24 VENDINGS
        </p>
      </div>
    </main>
  );
}

export default NotFoundPage;
