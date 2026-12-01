import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, SearchX } from 'lucide-react';
import { Navbar } from '../components/Navbar.tsx';
import { Footer } from '../components/Footer.tsx';
import { ServiceCard } from '../components/ServiceCard.tsx';
import { Badge } from '../components/ui/badge.tsx';
import { Button } from '../components/ui/button.tsx';
import { Input } from '../components/ui/input.tsx';
import { Label } from '../components/ui/label.tsx';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select.tsx';
import { Skeleton } from '../components/ui/skeleton.tsx';
import { Tabs, TabsList, TabsTrigger } from '../components/ui/tabs.tsx';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/pagination.tsx';
import { apiFetch } from '../lib/api.ts';
import { SERVICE_CATEGORIES, SERVICE_MODES, Service } from '../types/index.ts';
import { Reveal } from '../components/Reveal.tsx';

interface ServicesResponse {
  services: Service[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const PAGE_SIZE = 9;

function ServiceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="flex items-end justify-between border-t pt-4">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>
    </div>
  );
}

export function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const serviceMode = searchParams.get('serviceMode') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [data, setData] = useState<ServicesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (category) qs.set('category', category);
    if (serviceMode) qs.set('serviceMode', serviceMode);
    if (sort) qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', String(PAGE_SIZE));

    apiFetch<ServicesResponse>(`/api/services?${qs.toString()}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load services.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, serviceMode, sort, page]);

  const updateParam = (key: string, value: string, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (resetPage) next.set('page', '1');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('search', searchInput.trim(), true);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasFilters = Boolean(search || category || serviceMode || sort !== 'newest');
  const totalPages = data?.pagination.totalPages ?? 1;

  const renderPageNumbers = () => {
    const pages: number[] = [];
    const start = Math.max(1, Math.min(page - 1, totalPages - 2));
    const end = Math.min(totalPages, start + 2);
    for (let i = start; i <= end; i += 1) pages.push(i);
    return pages;
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1">
        {/* Page header */}
        <div className="border-b bg-card">
          <div className="container-page py-10 sm:py-12">
            <Reveal>
              <Badge variant="info" className="mb-4">
                <SlidersHorizontal aria-hidden="true" />
                Service directory
              </Badge>
              <h1 className="text-balance font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Repair Services Directory
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Filter admin-approved, available repair services with transparent base rates.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="container-page py-8 sm:py-10">
          {/* Category tabs */}
          <Tabs
            value={category || 'all'}
            onValueChange={(value) => updateParam('category', value === 'all' ? '' : value)}
          >
            <TabsList className="h-auto w-full flex-nowrap justify-start overflow-x-auto bg-transparent p-0">
              <TabsTrigger value="all" className="rounded-full border px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none">
                All Categories
              </TabsTrigger>
              {SERVICE_CATEGORIES.map((cat) => (
                <TabsTrigger
                  key={cat}
                  value={cat}
                  className="shrink-0 rounded-full border px-4 py-2 data-[state=active]:border-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                >
                  {cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {/* Filter toolbar */}
          <div className="mt-6 rounded-xl border bg-card p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <form id="service-search" onSubmit={handleSearchSubmit} className="md:col-span-5">
                <Label htmlFor="service-search-input" className="sr-only">
                  Search services
                </Label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id="service-search-input"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search service title or category..."
                    className="pl-10"
                  />
                </div>
              </form>

              <div className="md:col-span-3">
                <Select value={serviceMode || 'all'} onValueChange={(v) => updateParam('serviceMode', v === 'all' ? '' : v)}>
                  <SelectTrigger aria-label="Filter by service mode" className="w-full">
                    <SelectValue placeholder="All Modes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Modes</SelectItem>
                    {SERVICE_MODES.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2">
                <Select value={sort} onValueChange={(v) => updateParam('sort', v)}>
                  <SelectTrigger aria-label="Sort services" className="w-full">
                    <SelectValue placeholder="Sort" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="price_asc">Price: Low → High</SelectItem>
                    <SelectItem value="price_desc">Price: High → Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-2 grid grid-cols-2 gap-2">
                <Button type="submit" form="service-search" className="w-full" aria-label="Search">
                  <Search aria-hidden="true" />
                  <span className="md:hidden">Search</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetFilters}
                  disabled={!hasFilters}
                  className="w-full"
                  aria-label="Reset all filters"
                >
                  <RotateCcw aria-hidden="true" />
                  <span className="md:hidden">Reset</span>
                </Button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="size-3.5" aria-hidden="true" />
                <span className="tabular-nums">
                  {loading
                    ? 'Loading services…'
                    : `${data?.pagination.total ?? 0} ${data?.pagination.total === 1 ? 'service' : 'services'} matched`}
                </span>
              </div>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Reset all filters
                </button>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="mt-8">
            {loading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
                {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
                  <ServiceCardSkeleton key={idx} />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-10 text-center">
                <p className="text-sm font-medium text-destructive">{error}</p>
                <Button variant="outline" className="mt-4" onClick={resetFilters}>
                  Reset filters
                </Button>
              </div>
            ) : !data || data.services.length === 0 ? (
              <div className="rounded-xl border bg-card px-6 py-16 text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent">
                  <SearchX className="size-6 text-accent-foreground" aria-hidden="true" />
                </span>
                <h2 className="mt-5 font-display text-lg font-semibold text-foreground">
                  No matching services found
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Try adjusting your search keywords, category, or visit mode filter.
                </p>
                <Button className="mt-6" onClick={resetFilters}>
                  Clear filters
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {data.services.map((svc) => (
                    <ServiceCard key={svc._id} service={svc} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <Pagination className="mt-10">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          disabled={page <= 1}
                          onClick={() => updateParam('page', String(page - 1), false)}
                          aria-disabled={page <= 1}
                        />
                      </PaginationItem>

                      {renderPageNumbers().map((p) => (
                        <PaginationItem key={p}>
                          <PaginationLink
                            isActive={p === page}
                            onClick={() => updateParam('page', String(p), false)}
                          >
                            {p}
                          </PaginationLink>
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          disabled={page >= totalPages}
                          onClick={() => updateParam('page', String(page + 1), false)}
                          aria-disabled={page >= totalPages}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
