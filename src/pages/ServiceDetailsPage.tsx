import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Wrench,
  Star,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { SafeImage } from '../components/SafeImage.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { apiFetch } from '../lib/api.ts';
import { Service } from '../types/index.ts';

interface ServiceDetailsResponse {
  service: Service;
  technician: {
    name: string;
    email: string;
    image: string;
    area: string;
    bio: string;
  };
  reviews: Array<{
    _id: string;
    customerName: string;
    rating: number;
    comment: string;
    reviewedAt: string;
  }>;
}

export function ServiceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [details, setDetails] = useState<ServiceDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.phone && !customerPhone) setCustomerPhone(user.phone);
    if (user?.area && !address) setAddress(user.area);
  }, [user, customerPhone, address]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    apiFetch<ServiceDetailsResponse>(`/api/services/${id}`)
      .then((res) => {
        if (active) setDetails(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Service not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    if (!preferredDate || preferredDate < todayStr) {
      toast.error('Preferred date cannot be in the past.');
      return;
    }
    if (problemDescription.trim().length < 20) {
      toast.error('Please describe the problem in at least 20 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: id,
          customerPhone: customerPhone.trim(),
          address: address.trim(),
          preferredDate,
          problemDescription: problemDescription.trim(),
        }),
      });
      toast.success('Repair request submitted! Track it in your dashboard.');
      navigate('/dashboard/customer/bookings');
    } catch (err: any) {
      toast.error(err.message || 'Could not submit repair request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Services
        </Link>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-[4/3] bg-slate-200 dark:bg-slate-800 rounded-2xl" />
              <div className="h-8 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
            <div className="lg:col-span-5 h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        ) : error || !details ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
            <h1 className="text-xl font-display font-bold text-slate-900 dark:text-white">
              Service Unavailable
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {error || 'The requested repair service could not be found.'}
            </p>
            <Link
              to="/services"
              className="mt-6 inline-block px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium"
            >
              Browse Available Services
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Service Details & Technician Bio */}
            <div className="lg:col-span-7 space-y-8">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                <SafeImage
                  src={details.service.image}
                  alt={details.service.title}
                  fallbackLabel={details.service.category}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="text-blue-600 dark:text-blue-400">
                    {details.service.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{details.service.serviceMode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{details.service.estimatedDuration}</span>
                </div>

                <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
                  {details.service.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    {details.service.estimatedDuration}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    {details.service.serviceArea}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    {details.service.serviceMode}
                  </span>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white mb-2">
                    What Is Included
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {details.service.description}
                  </p>
                </div>
              </div>

              {/* Technician Profile Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex items-start gap-4">
                {details.technician.image ? (
                  <SafeImage
                    src={details.technician.image}
                    alt={details.technician.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-blue-600 text-white font-display font-bold flex items-center justify-center shrink-0 uppercase">
                    {details.technician.name.slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    Assigned Verified Technician
                  </p>
                  <h3 className="text-base font-display font-bold text-slate-900 dark:text-white mt-0.5">
                    {details.technician.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Coverage: {details.technician.area || details.service.serviceArea}
                  </p>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {details.technician.bio ||
                      'Certified FixMate repair specialist following transparent inspection and post-completion billing standards.'}
                  </p>
                </div>
              </div>

              {/* Service Reviews */}
              {details.reviews.length > 0 && (
                <div className="space-y-4">
                  <h2 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                    Verified Reviews ({details.reviews.length})
                  </h2>
                  {details.reviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {rev.customerName}
                        </span>
                        <div className="flex items-center gap-1 text-amber-500">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Pricing & Repair Request Form */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7">
                <div className="flex items-baseline justify-between pb-5 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Starting Base Price</p>
                    <p className="text-3xl font-display font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      ${details.service.basePrice.toFixed(2)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Pay after repair
                  </span>
                </div>

                {authLoading ? (
                  <div className="py-8 text-center text-sm text-slate-500">Checking session...</div>
                ) : !user ? (
                  <div className="pt-6 text-center space-y-4">
                    <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                      Sign in to request this repair
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Customer accounts can submit repair dates, track live status updates, and pay after completion.
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/sign-in?redirect=${encodeURIComponent(`/services/${id}`)}`)
                      }
                      className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                    >
                      Sign In to Request Repair
                    </button>
                  </div>
                ) : user.role !== 'customer' ? (
                  <div className="pt-6">
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 flex items-start gap-3">
                      <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                          Customer Account Required
                        </p>
                        <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                          You are signed in as a <span className="capitalize font-semibold">{user.role}</span>. Only customer accounts can submit repair requests.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="pt-6 space-y-4">
                    <h2 className="text-base font-display font-semibold text-slate-900 dark:text-white">
                      Request Repair Appointment
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          Your Name
                        </label>
                        <input
                          type="text"
                          value={user.name}
                          readOnly
                          className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                          Your Email
                        </label>
                        <input
                          type="email"
                          value={user.email}
                          readOnly
                          className="w-full px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-400 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+1 (555) 234-5678"
                          className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                          Preferred Date *
                        </label>
                        <input
                          type="date"
                          required
                          min={todayStr}
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Service Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street address, apartment/unit, neighborhood"
                        className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Problem Description (min 20 characters) *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={problemDescription}
                        onChange={(e) => setProblemDescription(e.target.value)}
                        placeholder="Describe device model, symptoms, error codes, or when the issue started..."
                        className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {problemDescription.trim().length} / 20 characters minimum
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium transition-colors"
                    >
                      {submitting ? 'Submitting Request...' : 'Request Repair'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
