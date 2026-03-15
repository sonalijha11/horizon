/**
 * mapDataProcessor.js
 *
 * Produces map-optimized data from CSV only: one representative
 * record per unique station/location (100% derived from datasets).
 */

const csvService = require('./csvService');

// ── Cached results (computed once) ──────────────────────────
let _mapData = null;

/**
 * Deduplicate: pick ONE representative record per location.
 * Groups by  district + station_name + type  and keeps the
 * latest-timestamp entry with the averaged value.
 */
function deduplicateForMap(records) {
  const map = new Map();
  records.forEach(r => {
    const key = `${r.district}|${r.station_name}|${r.type}`;
    if (!map.has(key)) {
      map.set(key, { ...r });
    } else {
      const existing = map.get(key);
      if (new Date(r.timestamp) > new Date(existing.timestamp)) {
        existing.timestamp = r.timestamp;
      }
      existing.value = Number(((existing.value + r.value) / 2).toFixed(2));
    }
  });
  return Array.from(map.values());
}

/**
 * Build map dataset from CSV-derived data only (no synthetic demo data).
 */
exports.buildMapData = () => {
  const all = csvService.getAllData();
  _mapData = deduplicateForMap(all);
  console.log(`[MapProcessor] Map dataset ready: ${_mapData.length} markers (derived from CSV).`);
};

exports.getMapData = (type) => {
  if (!_mapData) return [];
  if (type && type !== 'all') return _mapData.filter(d => d.type === type);
  return _mapData;
};
