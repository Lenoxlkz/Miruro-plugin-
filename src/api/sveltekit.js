// SvelteKit __data.json (devalue) decoder for Miruro endpoints.
// QuickJS-safe, cycle-safe, depth-bounded, zero Node dependencies.

const MAX_DECODE_DEPTH = 28;
const MAX_DATA_NODES = 12000;

function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/**
 * Unflattens a single SvelteKit node's `data` table (devalue format).
 * Handles negative sentinel codes:
 *   -1 = undefined, -2 = null, -3 = NaN, -4 = Infinity, -5 = -Infinity, -6 = -0
 * Handles tagged tuples: ["Date", iso], ["Set", ...idx], ["Map", ...kv], ["BigInt", str], ["RegExp", src, flags]
 */
export function unflattenDevalueArray(table, resolvePromise = null) {
  if (!Array.isArray(table) || table.length === 0) return null;
  if (table.length > MAX_DATA_NODES) {
    throw new Error(`devalue table too large (${table.length})`);
  }

  const memo = new Map();
  const visiting = new Set();

  function resolveRef(idx, depth) {
    if (typeof idx !== "number" || !Number.isInteger(idx)) return idx;
    if (idx === -1) return undefined;
    if (idx === -2) return null;
    if (idx === -3) return NaN;
    if (idx === -4) return Infinity;
    if (idx === -5) return -Infinity;
    if (idx === -6) return -0;
    if (idx < 0 || idx >= table.length) return undefined;
    if (memo.has(idx)) return memo.get(idx);
    if (visiting.has(idx) || depth > MAX_DECODE_DEPTH) return null;

    visiting.add(idx);
    const raw = table[idx];
    const value = hydrateRaw(raw, idx, depth + 1);
    visiting.delete(idx);
    memo.set(idx, value);
    return value;
  }

  function hydrateRaw(raw, selfIdx, depth) {
    if (raw === null || raw === undefined) return raw;
    if (typeof raw !== "object") return raw;

    if (Array.isArray(raw)) {
      if (raw.length >= 2 && typeof raw[0] === "string") {
        const tag = raw[0];
        if (tag === "Date" && typeof raw[1] === "string") return raw[1];
        if (tag === "BigInt" && typeof raw[1] === "string") return raw[1];
        if (tag === "RegExp") return String(raw[1] || "");
        if (tag === "URL" || tag === "URLSearchParams") return typeof raw[1] === "string" ? raw[1] : "";
        if (tag === "Object" && raw.length === 2) return resolveRef(raw[1], depth);
        // Streamed value: ["Promise", idx] where table[idx] is the chunk id a later NDJSON line settles.
        if (tag === "Promise" && raw.length === 2) {
          if (typeof resolvePromise !== "function") return null;
          const id = resolveRef(raw[1], depth);
          return typeof id === "number" ? resolvePromise(id) : null;
        }
        // Null-prototype object: ["null", key, ref, key, ref, ...]
        if (tag === "null") {
          const out = {};
          memo.set(selfIdx, out);
          for (let i = 1; i + 1 < raw.length; i += 2) {
            if (typeof raw[i] === "string") out[raw[i]] = resolveRef(raw[i + 1], depth);
          }
          return out;
        }
        if (tag === "Set") {
          const out = [];
          memo.set(selfIdx, out);
          for (let i = 1; i < raw.length; i++) {
            out.push(resolveRef(raw[i], depth));
          }
          return out;
        }
        if (tag === "Map") {
          const out = {};
          memo.set(selfIdx, out);
          for (let i = 1; i + 1 < raw.length; i += 2) {
            const k = resolveRef(raw[i], depth);
            const v = resolveRef(raw[i + 1], depth);
            if (k !== undefined && k !== null) out[String(k)] = v;
          }
          return out;
        }
      }

      const arr = [];
      if (selfIdx >= 0) memo.set(selfIdx, arr);
      for (let i = 0; i < raw.length; i++) {
        const entry = raw[i];
        arr.push(typeof entry === "number" ? resolveRef(entry, depth) : hydrateRaw(entry, -1, depth + 1));
      }
      return arr;
    }

    if (isPlainObject(raw)) {
      const obj = {};
      if (selfIdx >= 0) memo.set(selfIdx, obj);
      const keys = Object.keys(raw);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const ref = raw[k];
        obj[k] = typeof ref === "number" ? resolveRef(ref, depth) : hydrateRaw(ref, -1, depth + 1);
      }
      return obj;
    }

    return raw;
  }

  return resolveRef(0, 0);
}

/**
 * Decodes a SvelteKit `__data.json` payload:
 * - `{ type: "redirect", location: "/..." }` -> `{ redirect: location, nodes: [], merged: {} }`
 * - `{ type: "data", nodes: [...] }` -> `{ redirect: null, nodes: [...], merged: { ... } }`
 */
/**
 * Parses a raw `__data.json` body. SvelteKit streams pages with promises as NDJSON:
 * line 1 is `{type:"data",nodes:[...]}` and each later line is `{type:"chunk",id,data}`
 * settling one `["Promise", i]` value. Miruro's /watch page sends `episodesData` and
 * `sourcesData` this way, so a plain JSON.parse of the body fails.
 * Returns the head object with a non-enumerable `__chunks` map (id -> raw chunk).
 */
export function parseSvelteKitBody(text) {
  const lines = String(text || "").split("\n");
  let head = null;
  const chunks = {};
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const obj = JSON.parse(line);
    if (head === null) {
      head = obj;
      continue;
    }
    if (obj && obj.type === "chunk" && typeof obj.id === "number") chunks[obj.id] = obj;
  }
  if (head && typeof head === "object") {
    Object.defineProperty(head, "__chunks", { value: chunks, enumerable: false });
  }
  return head;
}

function makePromiseResolver(chunks) {
  const settled = {};
  const pending = {};
  function resolve(id) {
    if (Object.prototype.hasOwnProperty.call(settled, id)) return settled[id];
    const c = chunks ? chunks[id] : null;
    if (!c || c.error || pending[id]) return null;
    pending[id] = true;
    let v = null;
    if (Array.isArray(c.data)) v = unflattenDevalueArray(c.data, resolve);
    else if (typeof c.data === "number" && c.data < 0) v = null;
    settled[id] = v;
    return v;
  }
  return resolve;
}

export function decodeSvelteKitData(payload) {
  if (!payload || typeof payload !== "object") {
    return { redirect: null, nodes: [], merged: {} };
  }
  if (payload.type === "redirect" && typeof payload.location === "string") {
    return { redirect: payload.location, nodes: [], merged: {} };
  }

  const rawNodes = Array.isArray(payload.nodes) ? payload.nodes : [];
  const decodedNodes = [];
  const merged = {};
  const resolvePromise = makePromiseResolver(payload.__chunks || null);

  for (let i = 0; i < rawNodes.length; i++) {
    const node = rawNodes[i];
    if (!node || typeof node !== "object") continue;
    if (node.type === "data" && Array.isArray(node.data)) {
      const hydrated = unflattenDevalueArray(node.data, resolvePromise);
      decodedNodes.push(hydrated);
      if (isPlainObject(hydrated)) {
        const keys = Object.keys(hydrated);
        for (let j = 0; j < keys.length; j++) {
          const k = keys[j];
          if (hydrated[k] !== undefined) merged[k] = hydrated[k];
        }
      }
    } else if (node.type === "data" && isPlainObject(node.data)) {
      decodedNodes.push(node.data);
      Object.assign(merged, node.data);
    }
  }

  return { redirect: null, nodes: decodedNodes, merged };
}
