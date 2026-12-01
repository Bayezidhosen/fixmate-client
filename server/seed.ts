import dotenv from 'dotenv';
import { db, initDatabase } from './db.ts';
import { generateObjectId, hashPassword } from './security.ts';
import { BookingDoc, PaymentDoc, ServiceDoc, UserDoc } from './types.ts';

dotenv.config();

const IMG_SMARTPHONE = '/src/assets/images/service_smartphone_repair_1796041932765.jpg';
const IMG_LAPTOP = '/src/assets/images/service_laptop_repair_1796041933335.jpg';
const IMG_AC = '/src/assets/images/service_appliance_ac_1796041933251.jpg';
const IMG_FRIDGE_WASHER = '/src/assets/images/service_fridge_washer_1796041933899.jpg';
const IMG_TV_ELECTRICAL = '/src/assets/images/service_tv_electrical_1796041933799.jpg';

export async function runSeed(): Promise<void> {
  // 1. Optional Admin account ONLY from environment variables (never hardcoded secret)
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();

  if (adminEmail && adminPassword) {
    const existingAdmin = await db.users.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await db.users.insertOne({
        name: 'FixMate Administrator',
        email: adminEmail,
        passwordHash: hashPassword(adminPassword),
        image: '',
        role: 'admin',
        phone: '+1 (555) 010-9000',
        area: 'Headquarters',
        bio: 'Platform operations and quality assurance administrator.',
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
      });
      console.log(`[FixMate Seed] Admin account provisioned from env: ${adminEmail}`);
    }
  }

  // Skip data seeding if services already exist
  const serviceCount = await db.services.countDocuments();
  if (serviceCount > 0) {
    return;
  }

  const demoPassword = process.env.SEED_DEMO_PASSWORD?.trim() || 'FixMate2026!';
  const now = Date.now();
  const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();
  const daysFromNow = (d: number) => new Date(now + d * 86400000).toISOString().split('T')[0];

  // 2. Seed 2 Verified Technicians + 1 Sample Customer
  const tech1: UserDoc = await db.users.insertOne({
    name: 'Maya Chen',
    email: 'maya.chen@fixmate.io',
    passwordHash: hashPassword(demoPassword),
    image: '',
    role: 'technician',
    phone: '+1 (555) 234-8910',
    area: 'Downtown & Midtown',
    bio: 'Micro-soldering specialist and certified Apple/Android hardware technician with 9 years of board-level repair experience.',
    createdAt: daysAgo(28),
  });

  const tech2: UserDoc = await db.users.insertOne({
    name: 'David Okafor',
    email: 'david.okafor@fixmate.io',
    passwordHash: hashPassword(demoPassword),
    image: '',
    role: 'technician',
    phone: '+1 (555) 398-4421',
    area: 'Metro North & Eastside',
    bio: 'Licensed HVAC, refrigeration, and residential electrical engineer specializing in inverter compressors and smart home panels.',
    createdAt: daysAgo(25),
  });

  const customer1: UserDoc = await db.users.insertOne({
    name: 'Alex Rivera',
    email: 'alex.rivera@fixmate.io',
    passwordHash: hashPassword(demoPassword),
    image: '',
    role: 'customer',
    phone: '+1 (555) 812-3044',
    area: 'Midtown West',
    bio: 'Homeowner and product designer.',
    createdAt: daysAgo(20),
  });

  // 3. Seed 14 Approved Services across all 7 categories
  const seedServices: Array<Omit<ServiceDoc, '_id'>> = [
    {
      title: 'OLED & Retina Smartphone Screen Replacement',
      category: 'Smartphone',
      description:
        'Factory-calibrated OLED display replacement with True Tone retention, waterproof frame resealing, and full touch-digitizer diagnostics.',
      image: IMG_SMARTPHONE,
      basePrice: 129,
      estimatedDuration: '45 mins',
      serviceMode: 'Shop Drop-off',
      serviceArea: 'Downtown & Midtown',
      technicianName: tech1.name,
      technicianEmail: tech1.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(18),
    },
    {
      title: 'Smartphone Battery & Charging Port Micro-Repair',
      category: 'Smartphone',
      description:
        'High-cycle lithium-ion battery swap plus ultrasonic USB-C/Lightning port restoration and charging IC current verification.',
      image: IMG_SMARTPHONE,
      basePrice: 79,
      estimatedDuration: '40 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Downtown & Midtown',
      technicianName: tech1.name,
      technicianEmail: tech1.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(16),
    },
    {
      title: 'MacBook & Laptop Logic Board & Thermal Tune-Up',
      category: 'Laptop & PC',
      description:
        'Deep ultrasonic dust removal, high-conductivity phase-change thermal paste application, fan bearing inspection, and power-rail testing.',
      image: IMG_LAPTOP,
      basePrice: 145,
      estimatedDuration: '90 mins',
      serviceMode: 'Shop Drop-off',
      serviceArea: 'Downtown & Midtown',
      technicianName: tech1.name,
      technicianEmail: tech1.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(15),
    },
    {
      title: 'Laptop NVMe SSD Upgrade & OS Data Recovery',
      category: 'Laptop & PC',
      description:
        'Seamless storage cloning, NVMe Gen4 SSD installation, BIOS firmware update, and sector-level recovery for non-booting workstations.',
      image: IMG_LAPTOP,
      basePrice: 110,
      estimatedDuration: '75 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Downtown & Midtown',
      technicianName: tech1.name,
      technicianEmail: tech1.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(14),
    },
    {
      title: 'Split AC Deep Jet-Wash & Refrigerant Pressure Check',
      category: 'AC',
      description:
        'Complete evaporator coil sanitization, drain line pressure flush, blower wheel balancing, and digital manifold refrigerant verification.',
      image: IMG_AC,
      basePrice: 95,
      estimatedDuration: '60 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Metro North & Eastside',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(13),
    },
    {
      title: 'Inverter AC PCB & Compressor Diagnostics',
      category: 'AC',
      description:
        'Full inverter control board testing, capacitor and sensor replacement, and leak-detection nitrogen pressure testing for zero-cool units.',
      image: IMG_AC,
      basePrice: 165,
      estimatedDuration: '2 hours',
      serviceMode: 'Home Visit',
      serviceArea: 'Metro North & Eastside',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(12),
    },
    {
      title: 'Smart Refrigerator Cooling & Defrost System Repair',
      category: 'Refrigerator',
      description:
        'Diagnosis and replacement of faulty defrost thermostats, evaporator fans, door gaskets, and inverter compressor relays.',
      image: IMG_FRIDGE_WASHER,
      basePrice: 135,
      estimatedDuration: '90 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Metro North & Eastside',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(11),
    },
    {
      title: 'Double-Door Refrigerator Gas Recharge & Leak Seal',
      category: 'Refrigerator',
      description:
        'Precision vacuum evacuation, capillary line flush, copper micro-brazing, and R600a eco-refrigerant recharge to factory spec.',
      image: IMG_FRIDGE_WASHER,
      basePrice: 155,
      estimatedDuration: '2 hours',
      serviceMode: 'Home Visit',
      serviceArea: 'Metro North & Eastside',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(10),
    },
    {
      title: 'Front-Load Washing Machine Drum & Drain Pump Service',
      category: 'Washing Machine',
      description:
        'Resolves spin vibrations, E-code drainage faults, worn shock dampers, and blocked coin-trap impellers with genuine OEM parts.',
      image: IMG_FRIDGE_WASHER,
      basePrice: 115,
      estimatedDuration: '75 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Metro North & Eastside',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(9),
    },
    {
      title: 'Washing Machine Control Module & Inlet Valve Repair',
      category: 'Washing Machine',
      description:
        'Water pressure switch calibration, solenoid inlet valve replacement, and main PCB moisture-damage restoration.',
      image: IMG_FRIDGE_WASHER,
      basePrice: 125,
      estimatedDuration: '90 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Downtown & Midtown',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(8),
    },
    {
      title: '4K OLED & QLED TV Backlight & Power Board Repair',
      category: 'TV',
      description:
        'Fixes no-power standby faults, flickering LED backlight strips, T-Con ribbon artifacts, and HDMI ARC board soldering.',
      image: IMG_TV_ELECTRICAL,
      basePrice: 150,
      estimatedDuration: '90 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Downtown & Midtown',
      technicianName: tech1.name,
      technicianEmail: tech1.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(7),
    },
    {
      title: 'Smart TV Wall Mount Calibration & Audio Sync Setup',
      category: 'TV',
      description:
        'Precision laser-leveled wall mounting, concealed conduit routing, eARC soundbar integration, and color-profile calibration.',
      image: IMG_TV_ELECTRICAL,
      basePrice: 95,
      estimatedDuration: '60 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Downtown & Midtown',
      technicianName: tech1.name,
      technicianEmail: tech1.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(6),
    },
    {
      title: 'Home Breaker Panel & GFCI Circuit Diagnostics',
      category: 'Electrical',
      description:
        'Thermal imaging load check, tripping breaker replacement, GFCI outlet testing, and earthing continuity safety certification.',
      image: IMG_TV_ELECTRICAL,
      basePrice: 120,
      estimatedDuration: '60 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Metro North & Eastside',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(5),
    },
    {
      title: 'Smart Switch, Thermostat & EV Charger Pre-Check',
      category: 'Electrical',
      description:
        'Neutral-wire smart dimmer installation, smart thermostat C-wire routing, and dedicated 240V outlet load verification.',
      image: IMG_TV_ELECTRICAL,
      basePrice: 140,
      estimatedDuration: '75 mins',
      serviceMode: 'Home Visit',
      serviceArea: 'Metro North & Eastside',
      technicianName: tech2.name,
      technicianEmail: tech2.email,
      approvalStatus: 'approved',
      isAvailable: true,
      createdAt: daysAgo(4),
    },
  ];

  const insertedServices: ServiceDoc[] = [];
  for (const s of seedServices) {
    insertedServices.push(await db.services.insertOne(s));
  }

  // Also add 1 pending service so Admin Services queue has real initial data
  await db.services.insertOne({
    title: 'Gaming Desktop Custom Liquid Loop Maintenance',
    category: 'Laptop & PC',
    description:
      'Coolant flush, radiator fin cleaning, pump impeller inspection, and thermal benchmark validation for custom PC rigs.',
    image: IMG_LAPTOP,
    basePrice: 175,
    estimatedDuration: '2 hours',
    serviceMode: 'Shop Drop-off',
    serviceArea: 'Downtown & Midtown',
    technicianName: tech1.name,
    technicianEmail: tech1.email,
    approvalStatus: 'pending',
    isAvailable: true,
    createdAt: daysAgo(1),
  });

  // 4. Seed Sample Bookings across statuses + Payments for completed paid jobs
  const sPhone = insertedServices[0];
  const sAc = insertedServices[4];
  const sLaptop = insertedServices[2];
  const sFridge = insertedServices[6];
  const sTv = insertedServices[10];

  const b1 = await db.bookings.insertOne({
    serviceId: sAc._id,
    serviceTitle: sAc.title,
    serviceImage: sAc.image,
    category: sAc.category,
    basePrice: sAc.basePrice,
    technicianName: sAc.technicianName,
    technicianEmail: sAc.technicianEmail,
    customerName: customer1.name,
    customerEmail: customer1.email,
    customerPhone: customer1.phone,
    address: '412 Mercer Ave, Apt 4B, Midtown West',
    preferredDate: daysFromNow(2),
    problemDescription:
      'Living room split AC blows warm air after 15 minutes and drips water along the right side wall bracket.',
    status: 'completed',
    finalAmount: 115,
    paymentStatus: 'paid',
    statusHistory: [
      { status: 'requested', timestamp: daysAgo(10), actor: customer1.email },
      { status: 'accepted', timestamp: daysAgo(9), actor: tech2.email },
      { status: 'in-progress', timestamp: daysAgo(8), actor: tech2.email },
      { status: 'completed', timestamp: daysAgo(8), actor: tech2.email, note: 'Cleared clogged drain line and topped refrigerant.' },
    ],
    rating: 5,
    reviewComment: 'David arrived right on schedule, explained the pressure reading clearly, and left the room spotless.',
    reviewedAt: daysAgo(7),
    createdAt: daysAgo(10),
  });

  await db.payments.insertOne({
    bookingId: b1._id,
    serviceTitle: b1.serviceTitle,
    customerName: b1.customerName,
    customerEmail: b1.customerEmail,
    technicianName: b1.technicianName,
    technicianEmail: b1.technicianEmail,
    amount: 115,
    currency: 'usd',
    transactionId: `TXN-${generateObjectId().slice(0, 10).toUpperCase()}`,
    stripeSessionId: `cs_seed_${generateObjectId()}`,
    paymentStatus: 'paid',
    paidAt: daysAgo(7),
  });

  const b2 = await db.bookings.insertOne({
    serviceId: sPhone._id,
    serviceTitle: sPhone.title,
    serviceImage: sPhone.image,
    category: sPhone.category,
    basePrice: sPhone.basePrice,
    technicianName: sPhone.technicianName,
    technicianEmail: sPhone.technicianEmail,
    customerName: customer1.name,
    customerEmail: customer1.email,
    customerPhone: customer1.phone,
    address: '412 Mercer Ave, Apt 4B, Midtown West',
    preferredDate: daysFromNow(1),
    problemDescription:
      'Cracked OLED glass on the top-left corner causing intermittent ghost touches near the notification bar.',
    status: 'completed',
    finalAmount: 129,
    paymentStatus: 'unpaid',
    statusHistory: [
      { status: 'requested', timestamp: daysAgo(3), actor: customer1.email },
      { status: 'accepted', timestamp: daysAgo(2), actor: tech1.email },
      { status: 'in-progress', timestamp: daysAgo(1), actor: tech1.email },
      { status: 'completed', timestamp: daysAgo(1), actor: tech1.email, note: 'New OLED panel installed and water-resistance seal replaced.' },
    ],
    createdAt: daysAgo(3),
  });

  await db.bookings.insertOne({
    serviceId: sLaptop._id,
    serviceTitle: sLaptop.title,
    serviceImage: sLaptop.image,
    category: sLaptop.category,
    basePrice: sLaptop.basePrice,
    technicianName: sLaptop.technicianName,
    technicianEmail: sLaptop.technicianEmail,
    customerName: customer1.name,
    customerEmail: customer1.email,
    customerPhone: customer1.phone,
    address: '412 Mercer Ave, Apt 4B, Midtown West',
    preferredDate: daysFromNow(3),
    problemDescription:
      'MacBook Pro thermal throttles heavily during video exports and the right cooling fan makes a faint clicking noise.',
    status: 'in-progress',
    finalAmount: null,
    paymentStatus: 'unpaid',
    statusHistory: [
      { status: 'requested', timestamp: daysAgo(2), actor: customer1.email },
      { status: 'accepted', timestamp: daysAgo(1), actor: tech1.email },
      { status: 'in-progress', timestamp: daysAgo(0), actor: tech1.email },
    ],
    createdAt: daysAgo(2),
  });

  await db.bookings.insertOne({
    serviceId: sFridge._id,
    serviceTitle: sFridge.title,
    serviceImage: sFridge.image,
    category: sFridge.category,
    basePrice: sFridge.basePrice,
    technicianName: sFridge.technicianName,
    technicianEmail: sFridge.technicianEmail,
    customerName: customer1.name,
    customerEmail: customer1.email,
    customerPhone: customer1.phone,
    address: '412 Mercer Ave, Apt 4B, Midtown West',
    preferredDate: daysFromNow(4),
    problemDescription:
      'Freezer stays cold at -16C but the fresh food compartment stays at 11C with frost buildup on the rear vent.',
    status: 'requested',
    finalAmount: null,
    paymentStatus: 'unpaid',
    statusHistory: [{ status: 'requested', timestamp: daysAgo(1), actor: customer1.email }],
    createdAt: daysAgo(1),
  });

  await db.bookings.insertOne({
    serviceId: sTv._id,
    serviceTitle: sTv.title,
    serviceImage: sTv.image,
    category: sTv.category,
    basePrice: sTv.basePrice,
    technicianName: sTv.technicianName,
    technicianEmail: sTv.technicianEmail,
    customerName: customer1.name,
    customerEmail: customer1.email,
    customerPhone: customer1.phone,
    address: '412 Mercer Ave, Apt 4B, Midtown West',
    preferredDate: daysFromNow(5),
    problemDescription:
      'TV turned back on after replacing surge protector, so no repair visit needed right now.',
    status: 'cancelled',
    finalAmount: null,
    paymentStatus: 'unpaid',
    statusHistory: [
      { status: 'requested', timestamp: daysAgo(6), actor: customer1.email },
      { status: 'cancelled', timestamp: daysAgo(5), actor: customer1.email, note: 'Issue resolved with new surge strip.' },
    ],
    createdAt: daysAgo(6),
  });

  console.log(
    `[FixMate Seed] Seeded 3 users, ${insertedServices.length + 1} services, 5 bookings (including unpaid completed ${b2._id}), and 1 payment.`
  );
}

// Allow standalone CLI execution: `npx tsx server/seed.ts`
const isDirectCli =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.endsWith('seed.ts');

if (isDirectCli) {
  initDatabase()
    .then(() => runSeed())
    .then(() => {
      console.log('[FixMate Seed] Completed successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[FixMate Seed] Failed:', err);
      process.exit(1);
    });
}
