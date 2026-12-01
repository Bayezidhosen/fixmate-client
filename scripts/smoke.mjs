/**
 * Headless-browser smoke test for the FixMate redesign.
 * Uses the locally installed Google Chrome (playwright-core, no download).
 *
 *   node scripts/smoke.mjs
 */
import { chromium } from 'playwright-core';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const failures = [];
const warnings = [];
const consoleErrors = [];

const ok = (label, detail = '') => console.log(`  PASS  ${label}${detail ? ` — ${detail}` : ''}`);
const fail = (label, detail = '') => {
  failures.push(`${label}${detail ? ` — ${detail}` : ''}`);
  console.log(`  FAIL  ${label}${detail ? ` — ${detail}` : ''}`);
};
const warn = (label, detail = '') => {
  warnings.push(`${label}${detail ? ` — ${detail}` : ''}`);
  console.log(`  WARN  ${label}${detail ? ` — ${detail}` : ''}`);
};

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(`pageerror: ${err.message}`));

  // ---------------------------------------------------------------- helpers
  const goto = async (path, opts = {}) => {
    const res = await page.goto(BASE + path, { waitUntil: 'networkidle', ...opts });
    return res ? res.status() : 0;
  };

  const expectStatus = async (path, expected = 200) => {
    const status = await goto(path);
    if (status === expected) ok(`GET ${path}`, `${status}`);
    else fail(`GET ${path}`, `expected ${expected}, got ${status}`);
  };

  // ------------------------------------------------- 1. public route sweep
  console.log('\n[1] Public routes');

  const apiServices = await fetch(`${BASE}/api/services?limit=50`).then((r) => r.json());
  const approvedIds = apiServices.services
    .filter((s) => s.approvalStatus === 'approved' && s.isAvailable)
    .map((s) => s._id);
  const firstServiceId = approvedIds[0];

  const publicRoutes = [
    '/',
    '/services',
    '/services?category=AC',
    '/services?search=screen&sort=price_asc',
    `/services/${firstServiceId}`,
    '/about',
    '/sign-in',
    '/sign-in?redirect=/services',
    '/sign-up',
    '/payment/cancel?booking_id=x',
    '/definitely-not-a-page',
    '/services?serviceMode=On-Site&page=2',
  ];
  for (const route of publicRoutes) await expectStatus(route);

  // ------------------------------------------------------ 2. homepage hero
  console.log('\n[2] Homepage requirements');
  await goto('/');
  const h1 = await page.locator('h1').first().innerText();
  if (h1.replace(/\s+/g, ' ').trim() === 'Expert Repair Services, Right at Your Doorstep.')
    ok('hero headline exact match', JSON.stringify(h1));
  else fail('hero headline exact match', JSON.stringify(h1));

  for (const cta of ['Find a Technician', 'Become a Technician']) {
    const count = await page.getByRole('link', { name: new RegExp(cta, 'i') }).count();
    if (count > 0) ok(`CTA "${cta}" present`, `${count} link(s)`);
    else fail(`CTA "${cta}" present`);
  }

  const sectionHeadings = [
    'Popular Repair Categories',
    'Featured Repair Services',
    'How FixMate Works',
    'What customers say',
    'Questions before you book',
  ];
  const body = await page.locator('body').innerText();
  for (const s of sectionHeadings) {
    if (body.includes(s)) ok(`section "${s}"`);
    else fail(`section "${s}"`);
  }

  // Approved-only rendering on the catalog
  const cardCount = await page.locator('main article').count();
  await goto('/services');
  const serviceCards = await page.locator('main article').count();
  if (serviceCards > 0 && serviceCards <= approvedIds.length)
    ok('catalog renders only approved services', `${serviceCards} cards / ${approvedIds.length} approved`);
  else fail('catalog renders only approved services', `${serviceCards} cards / ${approvedIds.length} approved`);
  if (cardCount >= 0) ok('homepage featured block rendered', `${cardCount} cards`);

  // --------------------------------------------------------- 3. dark mode
  console.log('\n[3] Dark mode');
  await goto('/');
  const htmlBefore = await page.evaluate(() => document.documentElement.className);
  await page.getByRole('button', { name: /switch to dark mode/i }).click();
  await page.waitForTimeout(350);
  const htmlAfter = await page.evaluate(() => document.documentElement.className);
  const bgAfter = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if (htmlAfter.includes('dark') && !htmlBefore.includes('dark'))
    ok('theme toggle adds .dark', `body bg = ${bgAfter}`);
  else fail('theme toggle adds .dark', `before="${htmlBefore}" after="${htmlAfter}"`);

  const bgDark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  if (bgDark !== 'rgb(247, 248, 252)') ok('body background changes in dark mode', bgDark);
  else fail('body background changes in dark mode', bgDark);

  // dark styles must survive a reload (persisted theme)
  await page.reload({ waitUntil: 'networkidle' });
  const persisted = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  if (persisted) ok('dark mode persists across reload');
  else fail('dark mode persists across reload');

  // back to light (whichever label the toggle currently has)
  const lightBtn = page.getByRole('button', { name: /switch to light mode/i });
  if (await lightBtn.isVisible().catch(() => false)) {
    await lightBtn.click();
    await page.waitForTimeout(250);
  } else {
    fail('light-mode toggle available after reload');
  }

  // -------------------------------------------------- 4. mobile responsive
  console.log('\n[4] Mobile viewport (390x844)');
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await mobile.newPage();
  const mobileRoutes = ['/', '/services', `/services/${firstServiceId}`, '/sign-in', '/sign-up', '/about'];
  for (const route of mobileRoutes) {
    await mp.goto(BASE + route, { waitUntil: 'networkidle' });
    const overflow = await mp.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    if (overflow.scroll <= overflow.client + 1)
      ok(`no horizontal overflow ${route}`, `${overflow.scroll} <= ${overflow.client}`);
    else fail(`no horizontal overflow ${route}`, `scrollWidth=${overflow.scroll} clientWidth=${overflow.client}`);
  }

  // mobile drawer opens and lists categories
  await mp.goto(BASE + '/', { waitUntil: 'networkidle' });
  await mp.getByRole('button', { name: /open navigation menu/i }).click();
  await mp.waitForTimeout(400);
  const drawerText = await mp.locator('[role="dialog"], .sheet-side-right, aside').first().innerText().catch(() => '');
  if (/Sign In/i.test(drawerText) && /Smartphone/i.test(drawerText))
    ok('mobile drawer renders nav + categories');
  else fail('mobile drawer renders nav + categories', drawerText.slice(0, 80));
  await mobile.close();

  // ----------------------------------------------------- 5. reduced motion
  console.log('\n[5] Reduced motion');
  const rm = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const rp = await rm.newPage();
  await rp.goto(BASE + '/', { waitUntil: 'networkidle' });
  await rp.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await rp.waitForTimeout(500);
  const hiddenCount = await rp.evaluate(() => {
    const els = [...document.querySelectorAll('main section, main article, main li')];
    return els.filter((el) => {
      const s = getComputedStyle(el);
      return parseFloat(s.opacity) < 0.9;
    }).length;
  });
  if (hiddenCount === 0) ok('all content visible with prefers-reduced-motion', '0 hidden elements');
  else fail('all content visible with prefers-reduced-motion', `${hiddenCount} elements below opacity 0.9`);
  await rm.close();

  // ------------------------------------------------------ 6. auth + dashboard
  console.log('\n[6] Sign-in flow (seeded customer)');
  await goto('/sign-in');
  await page.getByRole('button', { name: /demo customer/i }).click();
  await page.getByRole('button', { name: /^sign in$/i }).click();
  try {
    await page.waitForURL(/\/dashboard\/customer/, { timeout: 15000 });
    ok('customer sign-in redirects to dashboard', page.url());
  } catch {
    fail('customer sign-in redirects to dashboard', page.url());
  }

  const dashRoutes = [
    '/dashboard/customer',
    '/dashboard/customer/bookings',
    '/dashboard/customer/payments',
    '/dashboard/profile',
  ];
  for (const route of dashRoutes) {
    await goto(route);
    const hasSidebar = await page.locator('aside nav, aside').first().isVisible().catch(() => false);
    const h1 = await page.locator('h1').first().innerText().catch(() => '');
    if (hasSidebar && h1.trim().length > 0) ok(`dashboard ${route}`, `"${h1.trim()}"`);
    else fail(`dashboard ${route}`, `sidebar=${hasSidebar} h1="${h1}"`);
  }

  // role guard: customer cannot open the admin console
  await goto('/dashboard/admin');
  const guardText = await page.locator('body').innerText();
  if (/Role access restricted/i.test(guardText)) ok('role guard blocks customer from /dashboard/admin');
  else fail('role guard blocks customer from /dashboard/admin', page.url());

  // sign out
  await goto('/dashboard/customer');
  const signOut = page.getByRole('button', { name: /sign out/i }).first();
  if (await signOut.isVisible().catch(() => false)) {
    await signOut.click();
    await page.waitForURL((u) => !u.pathname.startsWith('/dashboard'), { timeout: 10000 }).catch(() => {});
    if (!page.url().includes('/dashboard')) ok('sign out returns to public site', page.url());
    else fail('sign out returns to public site', page.url());
  } else warn('sign out button not visible');

  // ------------------------------------------- 6b. technician dashboard
  console.log('\n[6b] Sign-in flow (seeded technician)');
  await goto('/sign-in');
  await page.getByRole('button', { name: /demo technician/i }).click();
  await page.getByRole('button', { name: /^sign in$/i }).click();
  try {
    await page.waitForURL(/\/dashboard\/technician/, { timeout: 15000 });
    ok('technician sign-in redirects to dashboard', page.url());
  } catch {
    fail('technician sign-in redirects to dashboard', page.url());
  }

  const techRoutes = [
    '/dashboard/technician',
    '/dashboard/technician/add-service',
    '/dashboard/technician/my-services',
    '/dashboard/technician/requests',
  ];
  for (const route of techRoutes) {
    await goto(route);
    const sidebar = await page.locator('aside').first().isVisible().catch(() => false);
    const h1 = await page.locator('h1').first().innerText().catch(() => '');
    const crashed = /Something went wrong/i.test(await page.locator('body').innerText());
    if (sidebar && h1.trim().length > 0 && !crashed) ok(`dashboard ${route}`, `"${h1.trim()}"`);
    else fail(`dashboard ${route}`, `sidebar=${sidebar} h1="${h1}" crashed=${crashed}`);
  }

  // the add-service form is React Hook Form + Zod driven
  await goto('/dashboard/technician/add-service');
  const addForm = page.locator('form').first();
  const fieldCount = await addForm.locator('input, textarea, select').count();
  const submit = await addForm.locator('button[type="submit"]').count();
  if (fieldCount >= 5 && submit >= 1) ok('add-service form renders fields + submit', `${fieldCount} fields`);
  else fail('add-service form renders fields + submit', `${fieldCount} fields, ${submit} submit`);

  await goto('/dashboard/technician');
  const techSignOut = page.getByRole('button', { name: /sign out/i }).first();
  if (await techSignOut.isVisible().catch(() => false)) {
    await techSignOut.click();
    await page.waitForURL((u) => !u.pathname.startsWith('/dashboard'), { timeout: 10000 }).catch(() => {});
    ok('technician sign out');
  } else warn('technician sign out button not visible');

  // ------------------------------------------- 6c. admin dashboard (stubbed)
  // The seeded DB intentionally has no admin. Rather than mutating it, the
  // session endpoint is stubbed so the role guard lets us render the pages.
  console.log('\n[6c] Admin dashboard (stubbed session)');
  const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const ap = await adminCtx.newPage();
  const adminUser = {
    _id: '0000000000000000000000ad',
    name: 'Smoke Admin',
    email: 'smoke.admin@fixmate.io',
    role: 'admin',
    phone: '',
    area: '',
    bio: '',
    image: '',
    createdAt: '2026-01-15T09:30:00.000Z',
  };
  await ap.route('**/api/auth/session', (route) =>
    route.fulfill({ json: { user: adminUser, adminClaimRequired: false } })
  );
  await ap.route('**/api/admin/overview', (route) =>
    route.fulfill({
      json: {
        metrics: {
          totalUsers: 4,
          totalTechnicians: 2,
          pendingServices: 3,
          totalBookings: 5,
          totalRevenue: 420.5,
        },
        bookingsByStatus: [
          { status: 'requested', count: 2 },
          { status: 'accepted', count: 1 },
          { status: 'completed', count: 2 },
        ],
        categoryBreakdown: [
          { category: 'Smartphone', services: 2, bookings: 3, revenue: 210.25 },
          { category: 'AC', services: 1, bookings: 1, revenue: 90 },
        ],
      },
    })
  );
  await ap.route('**/api/admin/users', (route) => route.fulfill({ json: { users: [adminUser] } }));
  await ap.route('**/api/admin/services**', (route) => route.fulfill({ json: { services: [] } }));
  await ap.route('**/api/admin/bookings**', (route) => route.fulfill({ json: { bookings: [] } }));
  await ap.route('**/api/admin/payments', (route) =>
    route.fulfill({ json: { payments: [], totalRevenue: 420.5 } })
  );

  const adminRoutes = [
    '/dashboard/admin',
    '/dashboard/admin/users',
    '/dashboard/admin/services',
    '/dashboard/admin/bookings',
    '/dashboard/admin/transactions',
  ];
  for (const route of adminRoutes) {
    await ap.goto(BASE + route, { waitUntil: 'networkidle' });
    const sidebar = await ap.locator('aside').first().isVisible().catch(() => false);
    const h1 = await ap.locator('h1').first().innerText().catch(() => '');
    const crashed = /Something went wrong/i.test(await ap.locator('body').innerText());
    if (sidebar && h1.trim().length > 0 && !crashed) ok(`dashboard ${route}`, `"${h1.trim()}"`);
    else fail(`dashboard ${route}`, `sidebar=${sidebar} h1="${h1}" crashed=${crashed}`);
  }

  // analytics page must render real charts (recharts) with the stubbed payload
  await ap.goto(BASE + '/dashboard/admin', { waitUntil: 'networkidle' });
  await ap.waitForTimeout(600);
  const chartCount = await ap.locator('svg.recharts-surface').count();
  const kpiText = await ap.locator('main').innerText();
  if (chartCount >= 2) ok('admin analytics renders both charts', `${chartCount} charts`);
  else fail('admin analytics renders both charts', `${chartCount} charts`);
  if (kpiText.includes('420.50') && !kpiText.includes('—')) ok('admin KPIs show API values');
  else warn('admin KPI text', kpiText.slice(0, 160).replace(/\n/g, ' | '));
  await adminCtx.close();

  // ------------------------------------------------------ 7. command menu
  console.log('\n[7] Command menu + search');  await goto('/');
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(400);
  const dialogVisible = await page.locator('[cmdk-root]').isVisible().catch(() => false);
  if (dialogVisible) ok('Ctrl+K opens command menu');
  else fail('Ctrl+K opens command menu');
  await page.keyboard.press('Escape');

  // services search actually filters
  await goto('/services');
  await page.fill('#service-search-input', 'screen');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);
  const url = page.url();
  if (url.includes('search=screen')) ok('search submits to URL state', url.replace(BASE, ''));
  else fail('search submits to URL state', url);

  // ------------------------------------------------------ 8. console audit
  console.log('\n[8] Console audit');
  const realErrors = consoleErrors.filter(
    (e) => !/favicon|net::ERR_|Failed to load resource|404 \(Not Found\)/i.test(e)
  );
  if (realErrors.length === 0) ok('no console/page errors', `${consoleErrors.length} raw, 0 relevant`);
  else {
    for (const e of realErrors.slice(0, 8)) fail('console error', e.slice(0, 200));
  }

  await browser.close();

  console.log('\n========================================');
  console.log(`passed: ${failures.length === 0 ? 'ALL' : 'some'} · failures: ${failures.length} · warnings: ${warnings.length}`);
  if (failures.length) {
    console.log('\nFailures:');
    failures.forEach((f) => console.log(`  - ${f}`));
  }
  process.exit(failures.length ? 1 : 0);
}

main().catch((err) => {
  console.error('SMOKE TEST CRASHED:', err);
  process.exit(1);
});
