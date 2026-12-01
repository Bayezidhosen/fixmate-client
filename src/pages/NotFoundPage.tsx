import { Link } from 'react-router-dom';
import { ArrowLeft, Search, Wrench } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { Button } from '../components/ui/button.tsx';
import { Card, CardContent } from '../components/ui/card.tsx';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 items-center justify-center p-6">
        <Card className="w-full max-w-md shadow-[0_24px_60px_-45px_rgba(15,23,42,0.6)]">
          <CardContent className="p-8 text-center sm:p-10">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Wrench className="size-7" aria-hidden="true" />
            </span>

            <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-primary">
              404 · Page not found
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground">
              We couldn't find that page
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              The link may have moved, or the service is no longer active.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Button asChild>
                <Link to="/">
                  <ArrowLeft aria-hidden="true" />
                  Return home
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
