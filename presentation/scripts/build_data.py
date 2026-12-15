"""stats.json -> html/data/stats_slim.js  (a plain <script> so the iframes also work from file://)."""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parent.parent
d = json.load(open(root / "source_data" / "stats.json"))

NAMES = {"beerseba": "Beersheba", "san_francisco": "San Francisco", "concepcion": "Concepción"}
out = {"names": {c: NAMES.get(c, c.replace("_", " ").title()) for c in d["cities"]}}

out["table"] = d["scoring_tab_rows"]["table"]
out["published"] = d["published_transit_share_by_level"]
out["rank_los"] = d["ranking_by_mean_level_of_service_fit_scale"]
if "level_of_service_by_city" in d: out["los_by_city"] = d["level_of_service_by_city"]   # page numbers per scoring (metro), when exported          # {Fit|Literature: {area: [...]}}
out["levels"] = {a: [{k: v for k, v in r.items() if k in
                 ("id", "name", "mean_population", "w_population", "transit_share", "mf", "o_value", "o_maint", "o_annual",
                  "g_dial_cost", "g_goal_cost", "g_share_cost", "km2")} for r in rows]
                 for a, rows in d["ranking"]["levels"].items()}
out["share_mapping"] = {c: {k: v[k] for k in ("fit", "literature") if k in v} for c, v in d["share_mapping"].items()}
out["fit_parameters"] = {k: d["fit_parameters"][k] for k in ("headway", "speed", "walk", "mode", "shape")}
out["scoring_functions"] = {s: {"params": d["scoring_functions"][s]["params"]} for s in d["scoring_functions"]}

sc = {}
for c, v in d["scenarios"].items():
    sc[c] = {}
    for s in ("fit", "literature"):
        if s not in v: continue
        sc[c][s] = {name: {"cost_usd": x.get("cost_usd"), "vehicles": x.get("vehicles"), "areas": x.get("areas"), "timed_out": x.get("timed_out")}
                    for name, x in v[s]["scenarios"].items()}
out["scenarios"] = sc

pot, cor, dots = {}, {}, {}
need = set()
for sc_name in ("Fit", "Literature"):
    pot[sc_name], cor[sc_name], dots[sc_name] = {}, {}, {}
    for c, v in d["cities"].items():
        a = v["scorings"][sc_name]["metro"]
        p = a["potential"]
        pot[sc_name][c] = {"curve": {k: p["curve"][k] for k in ("field", "x", "y", "sd", "bx", "by", "bsd")},
                           "people_by_flag": p["people_by_flag"], "people": a["people"], "mean_los": a["mean_los"]}
        cr = a["correlation"]
        cor[sc_name][c] = {"n": cr["n"], "r2_density": cr["r2_density"], "r2_top": cr["r2_top"], "r2_top_local": cr["r2_top_local"],
                           "variables": [{k: x.get(k) for k in ("name", "gain", "slope", "influence", "cover", "local_gain", "local_positive", "local_influence")}
                                         for x in cr["variables"]]}
        need |= {x["name"] for x in cr["variables"]}
        m = (v.get("potential_dots") or {}).get("scorings", {}).get(sc_name, {}).get("metro")
        if m and m.get("lnd"):
            dots[sc_name][c] = {k: m[k] for k in ("lnd", "los", "pop", "flag")}
out["potential_dots"], out["potential"], out["correlation"] = dots, pot, cor
out["columns"] = {k: {"category": v.get("category"), "info": v.get("info"), "unit": v.get("unit")}
                  for k, v in d["column_dictionary"].items() if k in need}

# R2 of the transit share with level of service, + density, + census (held-out), per city and scoring: source_data/share_r2_stages.csv
import csv
st = {}
for r in csv.DictReader(open(root / "source_data" / "share_r2_stages.csv")):
    f = lambda k: float(r[k])
    st[r["city"]] = {"units": int(r["units"]), "density_census": f("density_census"),
                     "Fit": [f("fit_los"), f("fit_los_density"), f("fit_los_density_census")],
                     "Literature": [f("lit_los"), f("lit_los_density"), f("lit_los_density_census")]}
out["r2_stages"] = st

dst = root / "html" / "data" / "stats_slim.js"
dst.write_text("window.STATS=" + json.dumps(out, separators=(",", ":")) + ";\n")
print(dst, dst.stat().st_size // 1024, "KB; columns documented:", len(out["columns"]), "of", len(need))
