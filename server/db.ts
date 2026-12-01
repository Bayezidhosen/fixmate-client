import fs from 'fs';
import path from 'path';
import { MongoClient, Db, Collection, ObjectId, Document } from 'mongodb';
import {
  BookingDoc,
  PaymentDoc,
  ServiceDoc,
  UserDoc,
} from './types.ts';
import { generateObjectId } from './security.ts';

type CollectionName = 'users' | 'services' | 'bookings' | 'payments';

interface StoreData {
  users: UserDoc[];
  services: ServiceDoc[];
  bookings: BookingDoc[];
  payments: PaymentDoc[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'fixmate.json');

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let usingMongo = false;

let localStore: StoreData = {
  users: [],
  services: [],
  bookings: [],
  payments: [],
};

function ensureLocalStoreLoaded() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DATA_FILE)) {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      localStore = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        services: Array.isArray(parsed.services) ? parsed.services : [],
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
        payments: Array.isArray(parsed.payments) ? parsed.payments : [],
      };
    } catch {
      localStore = { users: [], services: [], bookings: [], payments: [] };
    }
  } else {
    persistLocalStore();
  }
}

function persistLocalStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(localStore, null, 2), 'utf8');
  fs.renameSync(tmpFile, DATA_FILE);
}

export async function initDatabase(): Promise<{ mode: 'mongodb' | 'local' }> {
  const uri = process.env.MONGODB_URI?.trim();
  const dbName = process.env.DB_NAME?.trim() || 'fixmate';

  if (uri) {
    try {
      mongoClient = new MongoClient(uri);
      await mongoClient.connect();
      mongoDb = mongoClient.db(dbName);
      usingMongo = true;

      // Enforce unique indexes on the exact 4 collections
      await mongoDb.collection('users').createIndex({ email: 1 }, { unique: true });
      await mongoDb.collection('services').createIndex({ approvalStatus: 1, isAvailable: 1, createdAt: -1 });
      await mongoDb.collection('bookings').createIndex({ customerEmail: 1, createdAt: -1 });
      await mongoDb.collection('bookings').createIndex({ technicianEmail: 1, createdAt: -1 });
      await mongoDb.collection('payments').createIndex({ stripeSessionId: 1 }, { unique: true });
      await mongoDb.collection('payments').createIndex({ bookingId: 1 }, { unique: true });

      console.log(`[FixMate DB] Connected to MongoDB database "${dbName}"`);
      return { mode: 'mongodb' };
    } catch (err) {
      console.error('[FixMate DB] MongoDB connection failed, falling back to local persistent store:', err);
      usingMongo = false;
    }
  }

  ensureLocalStoreLoaded();
  console.log('[FixMate DB] Using persistent local 4-collection store (.data/fixmate.json)');
  return { mode: 'local' };
}

export function isMongoConnected(): boolean {
  return usingMongo && mongoDb !== null;
}

function toMongoFilter(filter: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(filter)) {
    if (k === '_id' && typeof v === 'string' && /^[a-fA-F0-9]{24}$/.test(v)) {
      out._id = new ObjectId(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function normalizeMongoDoc<T extends { _id: string }>(doc: Document | null): T | null {
  if (!doc) return null;
  const copy: Record<string, unknown> = { ...doc };
  if (copy._id && typeof copy._id !== 'string') {
    copy._id = String(copy._id);
  }
  return copy as T;
}

function matchesFilter<T extends Record<string, any>>(item: T, filter: Record<string, any>): boolean {
  for (const [key, cond] of Object.entries(filter)) {
    if (key === '$or' && Array.isArray(cond)) {
      const anyMatch = cond.some((sub) => matchesFilter(item, sub));
      if (!anyMatch) return false;
      continue;
    }
    const val = item[key];
    if (cond !== null && typeof cond === 'object' && !Array.isArray(cond) && !(cond instanceof RegExp)) {
      if ('$in' in cond && Array.isArray(cond.$in)) {
        if (!cond.$in.includes(val)) return false;
      }
      if ('$ne' in cond) {
        if (val === cond.$ne) return false;
      }
      if ('$regex' in cond) {
        const re =
          cond.$regex instanceof RegExp
            ? cond.$regex
            : new RegExp(String(cond.$regex), String(cond.$options || ''));
        if (typeof val !== 'string' || !re.test(val)) return false;
      }
    } else if (cond instanceof RegExp) {
      if (typeof val !== 'string' || !cond.test(val)) return false;
    } else {
      if (val !== cond) return false;
    }
  }
  return true;
}

export interface FindOptions {
  sort?: Record<string, 1 | -1>;
  skip?: number;
  limit?: number;
}

export class FixMateCollection<T extends { _id: string }> {
  private name: CollectionName;

  constructor(name: CollectionName) {
    this.name = name;
  }

  private get mongoCol(): Collection<Document> {
    if (!mongoDb) throw new Error('MongoDB is not initialized');
    return mongoDb.collection(this.name);
  }

  private get localList(): T[] {
    return localStore[this.name] as unknown as T[];
  }

  async findOne(filter: Record<string, any>): Promise<T | null> {
    if (usingMongo && mongoDb) {
      const doc = await this.mongoCol.findOne(toMongoFilter(filter));
      return normalizeMongoDoc<T>(doc);
    }
    const found = this.localList.find((item) => matchesFilter(item, filter));
    return found ? structuredClone(found) : null;
  }

  async find(filter: Record<string, any> = {}, options: FindOptions = {}): Promise<T[]> {
    if (usingMongo && mongoDb) {
      let cursor = this.mongoCol.find(toMongoFilter(filter));
      if (options.sort) cursor = cursor.sort(options.sort);
      if (typeof options.skip === 'number' && options.skip > 0) cursor = cursor.skip(options.skip);
      if (typeof options.limit === 'number' && options.limit > 0) cursor = cursor.limit(options.limit);
      const docs = await cursor.toArray();
      return docs.map((d) => normalizeMongoDoc<T>(d)!);
    }

    let results = this.localList.filter((item) => matchesFilter(item, filter));

    if (options.sort) {
      const sortEntries = Object.entries(options.sort);
      results = [...results].sort((a: any, b: any) => {
        for (const [field, dir] of sortEntries) {
          const av = a[field];
          const bv = b[field];
          if (av === bv) continue;
          if (av == null) return 1;
          if (bv == null) return -1;
          if (typeof av === 'number' && typeof bv === 'number') {
            return (av - bv) * dir;
          }
          return String(av).localeCompare(String(bv)) * dir;
        }
        return 0;
      });
    }

    const skip = options.skip && options.skip > 0 ? options.skip : 0;
    const limit = options.limit && options.limit > 0 ? options.limit : results.length;
    return results.slice(skip, skip + limit).map((d) => structuredClone(d));
  }

  async countDocuments(filter: Record<string, any> = {}): Promise<number> {
    if (usingMongo && mongoDb) {
      return this.mongoCol.countDocuments(toMongoFilter(filter));
    }
    return this.localList.filter((item) => matchesFilter(item, filter)).length;
  }

  async insertOne(doc: Omit<T, '_id'> & { _id?: string }): Promise<T> {
    const _id = doc._id && /^[a-fA-F0-9]{24}$/.test(doc._id) ? doc._id : generateObjectId();

    if (usingMongo && mongoDb) {
      const insertPayload: Record<string, unknown> = {
        ...doc,
        _id: new ObjectId(_id),
      };
      await this.mongoCol.insertOne(insertPayload);
      return { ...doc, _id } as T;
    }

    // Enforce unique constraints locally for users.email and payments.stripeSessionId / bookingId
    if (this.name === 'users') {
      const email = (doc as unknown as UserDoc).email;
      if (this.localList.some((u) => (u as unknown as UserDoc).email === email)) {
        const err = new Error('Duplicate email');
        (err as any).code = 11000;
        throw err;
      }
    }
    if (this.name === 'payments') {
      const p = doc as unknown as PaymentDoc;
      if (
        this.localList.some(
          (x) =>
            (x as unknown as PaymentDoc).stripeSessionId === p.stripeSessionId ||
            (x as unknown as PaymentDoc).bookingId === p.bookingId
        )
      ) {
        const err = new Error('Duplicate payment');
        (err as any).code = 11000;
        throw err;
      }
    }

    const fullDoc = { ...doc, _id } as T;
    this.localList.push(structuredClone(fullDoc));
    persistLocalStore();
    return structuredClone(fullDoc);
  }

  async updateOne(
    filter: Record<string, any>,
    update: { $set?: Partial<T>; $push?: Record<string, unknown> }
  ): Promise<{ matchedCount: number; modifiedCount: number }> {
    if (usingMongo && mongoDb) {
      const res = await this.mongoCol.updateOne(toMongoFilter(filter), update as Document);
      return { matchedCount: res.matchedCount, modifiedCount: res.modifiedCount };
    }

    const idx = this.localList.findIndex((item) => matchesFilter(item, filter));
    if (idx === -1) return { matchedCount: 0, modifiedCount: 0 };

    const current = { ...this.localList[idx] } as any;
    if (update.$set) {
      Object.assign(current, update.$set);
    }
    if (update.$push) {
      for (const [field, val] of Object.entries(update.$push)) {
        const arr = Array.isArray(current[field]) ? [...current[field]] : [];
        arr.push(val);
        current[field] = arr;
      }
    }
    this.localList[idx] = current;
    persistLocalStore();
    return { matchedCount: 1, modifiedCount: 1 };
  }

  async updateMany(
    filter: Record<string, any>,
    update: { $set: Partial<T> }
  ): Promise<{ matchedCount: number; modifiedCount: number }> {
    if (usingMongo && mongoDb) {
      const res = await this.mongoCol.updateMany(toMongoFilter(filter), update as Document);
      return { matchedCount: res.matchedCount, modifiedCount: res.modifiedCount };
    }

    let matched = 0;
    for (let i = 0; i < this.localList.length; i++) {
      if (matchesFilter(this.localList[i], filter)) {
        this.localList[i] = { ...this.localList[i], ...update.$set };
        matched++;
      }
    }
    if (matched > 0) persistLocalStore();
    return { matchedCount: matched, modifiedCount: matched };
  }

  async deleteOne(filter: Record<string, any>): Promise<{ deletedCount: number }> {
    if (usingMongo && mongoDb) {
      const res = await this.mongoCol.deleteOne(toMongoFilter(filter));
      return { deletedCount: res.deletedCount };
    }

    const idx = this.localList.findIndex((item) => matchesFilter(item, filter));
    if (idx === -1) return { deletedCount: 0 };
    this.localList.splice(idx, 1);
    persistLocalStore();
    return { deletedCount: 1 };
  }
}

// Exactly 4 application collections: users, services, bookings, payments
export const db = {
  users: new FixMateCollection<UserDoc>('users'),
  services: new FixMateCollection<ServiceDoc>('services'),
  bookings: new FixMateCollection<BookingDoc>('bookings'),
  payments: new FixMateCollection<PaymentDoc>('payments'),
};
