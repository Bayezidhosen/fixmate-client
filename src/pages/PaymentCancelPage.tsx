import { Link } from 'react-router-dom';
import { ArrowLeft, Search, XCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent } from '../components/ui/card.tsx';

export function PaymentCancelPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-[0_24px_60px_-45px_rgba(15,23,42,0.6)]">
          <CardContent className="p-8 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-warning/10 text-warning">
              <XCircle className="size-7" aria-hidden="true" />
            </span>

            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-warning">
              Payment cancelled
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground">
              No charge was made
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Your checkout was cancelled before payment. Your booking is still safe — you can
              return to it and complete the payment whenever you are ready.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Button asChild>
                <Link to="/dashboard/customer/bookings">
                  <ArrowLeft aria-hidden="true" />
                  Back to my bookings
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/services">
                  <Search aria-hidden="true" />
                  Browse services
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
