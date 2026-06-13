import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Compass, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-50 text-blue-500">
        <Compass className="h-12 w-12" />
      </div>
      <h1 className="mb-2 text-6xl font-bold tracking-tight text-gray-900">404</h1>
      <h2 className="mb-4 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
        Lost your way in the job hunt?
      </h2>
      <p className="mx-auto mb-8 max-w-md text-lg text-gray-500">
        We can't seem to find the page you're looking for. It might have been removed,
        renamed, or didn't exist in the first place.
      </p>
      <Link
        to="/"
        className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <ArrowLeft className="mr-2 h-5 w-5" />
        Return to Homepage
      </Link>
    </div>
  );
};

export default NotFound;
