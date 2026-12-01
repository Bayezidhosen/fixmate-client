import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-5">
            <Wrench className="w-6 h-6" />
          </div>
          <p className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
            404 · PAGE NOT FOUND
          </p>
          <h1 className="mt-2 text-2xl font-display font-bold text-slate-900 dark:text-white">
            We couldn't find that page
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            The link may have moved or the service is no longer active.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/"
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              Return Home
            </Link>
            <Link
              to="/services"
              className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-medium"
            >
              Browse Services
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
