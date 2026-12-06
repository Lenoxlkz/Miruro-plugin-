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
export function unflattenDevalueArray(table) {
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

  for (let i = 0; i < rawNodes.length; i++) {
    const node = rawNodes[i];
    if (!node || typeof node !== "object") continue;
    if (node.type === "data" && Array.isArray(node.data)) {
      const hydrated = unflattenDevalueArray(node.data);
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
