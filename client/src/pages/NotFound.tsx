import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-6xl font-bold text-slate-300 mb-4">404</h1>
      <p className="text-xl text-slate-500 mb-6">Page Not Found</p>
      <Link to="/" className="text-indigo-600 hover:underline">
        Back to Home
      </Link>
    </div>
  );
}
