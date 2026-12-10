import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localDbDir = path.resolve(__dirname, '../data/local-db');

const ensureDir = () => {
  if (!fs.existsSync(localDbDir)) {
    fs.mkdirSync(localDbDir, { recursive: true });
  }
};

const generateObjectId = () => crypto.randomBytes(12).toString('hex');

const toComparable = (val) => {
  if (val instanceof Date) return val.getTime();
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(val)) {
    const parsed = Date.parse(val);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return val;
};

const matchesFilter = (doc, filter = {}) => {
  if (!filter || Object.keys(filter).length === 0) return true;

  return Object.entries(filter).every(([key, condition]) => {
    const docVal = doc[key];

    if (condition !== null && typeof condition === 'object' && !(condition instanceof Date)) {
      return Object.entries(condition).every(([op, target]) => {
        const left = toComparable(docVal);
        const right = toComparable(target);

        if (op === '$gte') return left >= right;
        if (op === '$gt') return left > right;
        if (op === '$lte') return left <= right;
        if (op === '$lt') return left < right;
        if (op === '$in' && Array.isArray(target)) {
          return target.map(String).includes(String(docVal));
        }
        return false;
      });
    }

    return String(docVal) === String(condition);
  });
};

const applyUpdate = (doc, update = {}) => {
  const next = { ...doc };

  if (update.$set && typeof update.$set === 'object') {
    Object.assign(next, update.$set);
  }

  if (update.$inc && typeof update.$inc === 'object') {
    for (const [k, delta] of Object.entries(update.$inc)) {
      next[k] = (Number(next[k]) || 0) + Number(delta);
    }
  }

  for (const [k, v] of Object.entries(update)) {
    if (!k.startsWith('$') && v !== undefined) {
      next[k] = v;
    }
  }

  next.updatedAt = new Date().toISOString();
  return next;
};

const sortDocs = (docs, sortSpec) => {
  if (!sortSpec) return docs;

  const entries =
    typeof sortSpec === 'string'
      ? sortSpec
          .trim()
          .split(/\s+/)
          .map((token) => (token.startsWith('-') ? [token.slice(1), -1] : [token, 1]))
      : Object.entries(sortSpec);

  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = toComparable(a[field]);
      const bv = toComparable(b[field]);
      if (av === bv) continue;
      if (av === undefined || av === null) return 1;
      if (bv === undefined || bv === null) return -1;
      return (av < bv ? -1 : 1) * (dir >= 0 ? 1 : -1);
    }
    return 0;
  });
};

export const createLocalModel = (collectionName, MongooseModel) => {
  const filePath = path.join(localDbDir, `${collectionName}.json`);

  const readAll = () => {
    ensureDir();
    if (!fs.existsSync(filePath)) {
      return [];
    }
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const writeAll = (docs) => {
    ensureDir();
    fs.writeFileSync(filePath, JSON.stringify(docs, null, 2));
  };

  const buildValidatedDoc = (data, existingId = null) => {
    const temp = new MongooseModel(data);
    const plain = JSON.parse(JSON.stringify(temp.toObject({ depopulate: true })));
    const now = new Date().toISOString();
    return {
      ...plain,
      _id: existingId ? String(existingId) : String(plain._id || generateObjectId()),
      createdAt: data.createdAt || plain.createdAt || now,
      updatedAt: now,
    };
  };

  const wrapDocument = (rawDoc) => {
    if (!rawDoc) return null;
    const doc = { ...rawDoc };

    Object.defineProperty(doc, 'validateSync', {
      enumerable: false,
      value: () => new MongooseModel(doc).validateSync(),
    });

    Object.defineProperty(doc, 'save', {
      enumerable: false,
      value: async () => {
        const validationErr = new MongooseModel(doc).validateSync();
        if (validationErr) {
          throw validationErr;
        }
        const docs = readAll();
        const idx = docs.findIndex((d) => String(d._id) === String(doc._id));
        const normalized = buildValidatedDoc(doc, doc._id);
        if (idx >= 0) {
          docs[idx] = { ...docs[idx], ...normalized, createdAt: docs[idx].createdAt };
        } else {
          docs.push(normalized);
        }
        writeAll(docs);
        Object.assign(doc, normalized);
        return doc;
      },
    });

    return doc;
  };

  const makeQuery = (executor) => {
    let sortSpec = null;
    let limitCount = null;
    let isLean = false;

    const query = {
      sort(spec) {
        sortSpec = spec;
        return query;
      },
      limit(n) {
        limitCount = n;
        return query;
      },
      lean() {
        isLean = true;
        return query;
      },
      then(resolve, reject) {
        return Promise.resolve()
          .then(() => executor({ sortSpec, limitCount, isLean }))
          .then(resolve, reject);
      },
    };

    return query;
  };

  function LocalModel(data = {}) {
    const now = new Date().toISOString();
    const draft = {
      _id: generateObjectId(),
      ...data,
      createdAt: data.createdAt || now,
      updatedAt: now,
    };
    return wrapDocument(draft);
  }

  LocalModel.find = (filter = {}) =>
    makeQuery(({ sortSpec, limitCount, isLean }) => {
      let results = readAll().filter((d) => matchesFilter(d, filter));
      results = sortDocs(results, sortSpec);
      if (typeof limitCount === 'number') {
        results = results.slice(0, limitCount);
      }
      return isLean ? results : results.map(wrapDocument);
    });

  LocalModel.findOne = (filter = {}) =>
    makeQuery(({ sortSpec, isLean }) => {
      let results = readAll().filter((d) => matchesFilter(d, filter));
      results = sortDocs(results, sortSpec);
      const hit = results[0] || null;
      return isLean ? hit : wrapDocument(hit);
    });

  LocalModel.findById = (id) =>
    makeQuery(({ isLean }) => {
      const hit = readAll().find((d) => String(d._id) === String(id)) || null;
      return isLean ? hit : wrapDocument(hit);
    });

  LocalModel.create = async (data) => {
    const instance = new LocalModel(data);
    return instance.save();
  };

  LocalModel.findByIdAndUpdate = async (id, update, options = {}) => {
    const docs = readAll();
    const idx = docs.findIndex((d) => String(d._id) === String(id));
    if (idx === -1) return null;

    const next = applyUpdate(docs[idx], update);
    if (options.runValidators) {
      const err = new MongooseModel(next).validateSync();
      if (err) throw err;
    }

    docs[idx] = next;
    writeAll(docs);
    return wrapDocument(options.new === false ? docs[idx] : next);
  };

  LocalModel.findByIdAndDelete = async (id) => {
    const docs = readAll();
    const idx = docs.findIndex((d) => String(d._id) === String(id));
    if (idx === -1) return null;
    const [removed] = docs.splice(idx, 1);
    writeAll(docs);
    return wrapDocument(removed);
  };

  LocalModel.updateMany = async (filter = {}, update = {}) => {
    const docs = readAll();
    let matchedCount = 0;
    let modifiedCount = 0;

    const updatedDocs = docs.map((doc) => {
      if (!matchesFilter(doc, filter)) return doc;
      matchedCount += 1;
      modifiedCount += 1;
      return applyUpdate(doc, update);
    });

    writeAll(updatedDocs);
    return { matchedCount, modifiedCount };
  };

  LocalModel.deleteMany = async (filter = {}) => {
    const docs = readAll();
    const remaining = docs.filter((doc) => !matchesFilter(doc, filter));
    const deletedCount = docs.length - remaining.length;
    writeAll(remaining);
    return { deletedCount };
  };

  LocalModel.bulkWrite = async (operations = []) => {
    const docs = readAll();
    for (const op of operations) {
      if (op.updateOne) {
        const { filter, update } = op.updateOne;
        const idx = docs.findIndex((d) => matchesFilter(d, filter));
        if (idx !== -1) {
          docs[idx] = applyUpdate(docs[idx], update);
        }
      }
    }
    writeAll(docs);
    return { ok: 1 };
  };

  LocalModel.countDocuments = async (filter = {}) => {
    return readAll().filter((d) => matchesFilter(d, filter)).length;
  };

  return LocalModel;
};
