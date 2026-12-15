// helpers shared by the interactive slides. Data comes from data/stats_slim.js (window.STATS).
const S = window.STATS;
const $ = (id) => document.getElementById(id);
const nm = (c) => S.names[c] || c;
const fmt = (x, d = 1) => (x == null || isNaN(x)) ? "–" : x.toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d});
const pct = (x, d = 1) => x == null ? "–" : fmt(100 * x, d) + "%";
const si = (x, d = 1) => {                       // 12.3k, 4.5M, 1.2B
  if (x == null || isNaN(x)) return "–";
  const a = Math.abs(x);
  if (a >= 1e12) return fmt(x / 1e12, d) + "T";
  if (a >= 1e9) return fmt(x / 1e9, d) + "B";
  if (a >= 1e6) return fmt(x / 1e6, d) + "M";
  if (a >= 1e3) return fmt(x / 1e3, d) + "k";
  return fmt(x, a < 10 ? 2 : d);
};
const params = new URLSearchParams(location.search);
function fillSelect(id, items, def, onchange) {   // items: [[value,label],...]
  const el = $(id);
  el.innerHTML = items.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
  if (def != null) el.value = def;
  el.addEventListener("change", onchange);
  return el;
}
const CITY_ORDER = Object.keys(S.names).sort((a, b) => nm(a).localeCompare(nm(b)));
const AREAS = [["metro", "Metro area"], ["core", "Urban core"], ["municipality", "Municipality"], ["official", "Region"]];
const PLOT_BASE = {
  paper_bgcolor: "rgba(0,0,0,0)", plot_bgcolor: "rgba(0,0,0,0)",
  font: {color: "#fff", family: "Helvetica, Arial, sans-serif", size: 14},
  xaxis: {gridcolor: "#2a2d31", zerolinecolor: "#444", linecolor: "#555"},
  yaxis: {gridcolor: "#2a2d31", zerolinecolor: "#444", linecolor: "#555"},
};
function layout(extra) {
  const l = JSON.parse(JSON.stringify(PLOT_BASE));
  for (const k in extra) l[k] = (typeof extra[k] === "object" && !Array.isArray(extra[k]) && l[k]) ? Object.assign(l[k], extra[k]) : extra[k];
  for (const k of Object.keys(l)) if (/^[xy]axis\d*$/.test(k) && l[k].title) { l[k].automargin = true; if (typeof l[k].title === "string") l[k].title = {text: l[k].title, standoff: 10, font: {size: 16}}; }
  return l;
}

// ---- scoring: every page can switch between the two level-of-service scorings (Fit is the default) ----
const SCORINGS = [["Fit", "Fit"], ["Literature", "Literature"]];
const scKey = (sc) => sc.toLowerCase();                       // scenarios / share_mapping use lower case
// city LOS per scoring, both from the same source (never mix sources): level_of_service_by_city (page numbers, metro only) when stats.json has it,
// otherwise the offline people-weighted means (ranking_by_mean_level_of_service_fit_scale), which exist for all four areas
function rankRows(area, sc = "Fit") {
  const rows = (S.los_by_city && area === "metro")
    ? Object.entries(S.los_by_city).map(([c, v]) => ({city: c, los: v[sc]}))
    : S.rank_los[sc][area].map((r) => ({city: r.city, los: r.mean_los}));
  return rows.sort((a, b) => b.los - a.los);
}

// share mapping of one city for a scoring; the Literature entry has no shape/base, so it takes the (shared) ones of the Fit entry
function shareMap(city, sc) {
  const m = S.share_mapping[city], f = m.fit;
  return sc === "Fit" ? f : Object.assign({shape: f.shape, base: f.base}, m.literature);
}

// keep every Plotly plot matched to its box (the iframe can reach its final size after the first draw, e.g. on slow loads)
(function () {
  let t = null;
  function fit() {
    if (!window.Plotly) return;
    document.querySelectorAll(".js-plotly-plot").forEach((g) => { try { Plotly.Plots.resize(g); } catch (e) {} });
  }
  function soon() { clearTimeout(t); t = setTimeout(fit, 60); }
  window.addEventListener("resize", soon);
  window.addEventListener("load", () => { [100, 400, 1000, 2500].forEach((ms) => setTimeout(fit, ms)); });
  if (window.ResizeObserver) new ResizeObserver(soon).observe(document.documentElement);
})();
