import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <main className="grid min-h-screen place-items-center bg-zinc-50 p-6">
    <div className="text-center">
      <p className="text-sm font-semibold text-zinc-500">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-zinc-950">Page not found</h1>
      <Link
        to="/dashboard"
        className="mt-5 inline-flex rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
      >
        Dashboard
      </Link>
    </div>
  </main>
);

export default NotFoundPage;
