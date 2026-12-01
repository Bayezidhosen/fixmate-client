import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';

export function PaymentCancelPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
            Payment Cancelled
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            No charges were made. You can complete payment anytime from your bookings dashboard.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              to="/dashboard/customer/bookings"
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
            >
              Return to My Bookings
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
