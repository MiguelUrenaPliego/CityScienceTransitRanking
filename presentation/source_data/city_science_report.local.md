# City science report: everything needed to understand the level of service and to draw the plots (local file, 2026-12-15; for the agent that prepares the presentation)

No geographic files here: no coordinates, no maps, no polygons. Everything is numbers per city, per area and per scoring.

## Files

The report folder holds two files: this text and `stats.json` (everything numeric: section 10). The per-city statistics that `build_report.py` writes are kept outside it (`flex/results/report_parts/<city>_stats.json`) and merged into `stats.json` by `flex/assemble_stats_json.py`.
Where this text says `<city>.json`, `index.json`, `stats.scorings...` or `parts/`, read `stats.json` -> `cities.<city>.scorings...`; the old per-city file contents are in `stats.json` as `published_transit_share_by_level`, `share_mapping` (R2 and mapping per city), `scenarios.<city>.<fit|literature>`,
`ranking_by_mean_level_of_service_fit_scale`, `fit_parameters` and `column_dictionary` (name, category, info, definition, type, unit of every common census column).

Areas (four, per city): `metro` = UN Degree-of-Urbanisation functional urban area; `core` = UN urban centre; `official` = the official metropolitan area / region; `municipality` = the municipality that gives the city
its name. Andorra has one municipality and no sub-municipal units, so some of its areas are identical; `municipality` and `core` often have too few cells for the regression statistics (then the entries are `null`).

## 0. Current results (ranking and statistics)

<!-- RESULTS:BEGIN (written by flex/assemble_stats_json.py; do not edit) -->

There are exactly two level-of-service scorings, the same functions for every city: Fit (curves estimated from the cities' transit shares; the default of the maps) and Literature (published curves, not fitted). The level of service of a city is the people-weighted mean over its UN metro area (the number in the top bar of the city page, the circles of the globe and the metro ranking use the Fit one). Ranked by the Fit scoring:

(Shanghai's row is from its previous build until its new map is finished; rerun this script then.)

| # | City | Level of service Fit | Level of service Literature | Published share % | Fit share % | R2 Fit | R2 Literature | Network value (M USD PPP) |
|---|---|---|---|---|---|---|---|---|
| 1 | concepcion | 33.27 | 71.7 | 46.8 | 46.8 | 0.73 | 0.74 | 254 |
| 2 | hamburg | 31.21 | 62.6 | 18.3 | 18.3 | 0.93 | 0.69 | 226369 |
| 3 | taipei | 29.88 | 64.6 | 31.0 | 31.0 | 0.59 | 0.44 | 64224 |
| 4 | gipuzkoa | 29.04 | 64.1 | 19.8 | 19.8 | 0.77 | 0.51 | 7614 |
| 5 | shanghai | 28.48 | 58.3 | 41.6 | 33.0 | 0.58 | 0.46 | 223081 |
| 6 | guadalajara | 28.31 | 62.7 | 43.4 | 43.4 | 0.47 | 0.50 | 14869 |
| 7 | beerseba | 22.63 | 57.2 | 22.4 | 22.4 | 0.60 | 0.46 | 2789 |
| 8 | toronto | 21.74 | 55.6 | 14.2 | 14.2 | 0.58 | 0.47 | 178749 |
| 9 | boston | 17.43 | 42.4 | 16.8 | 16.8 | 0.76 | 0.63 | 254078 |
| 10 | san_francisco | 13.54 | 43.8 | 11.6 | 11.6 | 0.53 | 0.22 | 764673 |
| 11 | andorra | 8.27 | 38.4 | 4.7 | 4.7 | 0.50 | 0.33 | 40 |

### Transit share explained per city (weighted R2, out of fold over 5 spatial folds)

Units: the outcome units of the fit (merged into the official coarser areas where the fit does so). Models are weighted least squares on the transit share; level of service (Fit or Literature scoring) and log density enter with their square; census = the 5 controls most correlated with the share (chosen inside each training fold, from the 13 census controls of the fit data). Level of service is the people-weighted mean of the unit's cells. Cities with very few units (Andorra) give negative values: the model is worse than the mean there. Concepcion and Guadalajara need class controls to show the effect of service (the fit uses them), so the level-of-service-alone value is low there. Shanghai has no fit units in the current build.

| City | Units | Density + census | LOS Fit | LOS Fit + density | LOS Fit + density + census | LOS Literature | LOS Literature + density | LOS Literature + density + census |
|---|---|---|---|---|---|---|---|---|
| hamburg | 20 | 0.77 | 0.93 | 0.93 | 0.83 | 0.92 | 0.91 | 0.84 |
| boston | 1027 | 0.54 | 0.74 | 0.75 | 0.74 | 0.72 | 0.73 | 0.73 |
| gipuzkoa | 24 | 0.39 | 0.71 | 0.69 | 0.45 | 0.71 | 0.68 | 0.47 |
| toronto | 158 | 0.68 | 0.54 | 0.60 | 0.77 | 0.52 | 0.59 | 0.75 |
| san_francisco | 1490 | 0.63 | 0.54 | 0.57 | 0.69 | 0.34 | 0.49 | 0.66 |
| beerseba | 30 | 0.64 | 0.30 | 0.27 | 0.60 | 0.35 | 0.34 | 0.60 |
| taipei | 19 | 0.69 | 0.09 | 0.56 | 0.73 | -0.17 | 0.52 | 0.71 |
| concepcion | 545 | 0.83 | 0.07 | 0.07 | 0.83 | 0.08 | 0.08 | 0.83 |
| guadalajara | 70 | 0.37 | -0.06 | -0.08 | 0.38 | 0.07 | -0.04 | 0.45 |
| andorra | 7 | -0.88 | -0.63 | -0.94 | -1.93 | -0.87 | -1.35 | -2.28 |

In-sample R2 and the 5 census columns of each city are in `stats.json` -> `share_explained.<city>`.

<!-- RESULTS:END -->

## 1. The two scorings

Both turn the transit service a place gets into a **level of service** from 0 to 100 for every H3 cell (the reference service, the best rail service with the shortest headway and walk at the reference speed, is 100).

* **Literature**: the TransitLOS default (`ScoreParams`), the form of the published literature (a headway curve with elasticity, a saturating speed curve, a walk distance decay, mode values, then a
  nested combination of mode, speed and headway capped at 1). Its parameters are not fitted.
* **Fit**: the same ingredients with every curve **estimated from the transit shares of the cities' own census / survey units** (no literature value enters the fit). It can exceed 100 where a service is faster than the reference.

How a cell is scored (both): every stop group ("item") reaching the cell gets `mode factor x headway curve x speed curve x walk curve`, the cell takes the **best** item (max), and the fit then applies `log(1 + value / eps) / reference`.
The headway, speed and mode of an item are those of the stops' service profiles (up to 20 per station, from the GTFS feeds, window 6-22 h on one weekday).

## 2. The fitted curves (the Fit scoring)

All values below are in `index.json -> fit_parameters` (`headway`, `speed`, `walk`, `mode`, `mode_walk`, `curves`, `eps`, ...).

* **Headway** (min): equal to 1 up to a fitted start (**5.5 min**), then a constant elasticity in three ranges: **1.24** from 5.5 to 15 min, **0.67** from 15 to 40 min, **0.13** beyond 40 min
  (curve value: 0.63 at 8 min, 0.29 at 15 min, 0.18 at 30 min, 0.14 at 60 min, 0.13 at 120 min). The tail is gentle: even a very infrequent service keeps about 13 % of its value.
* **Speed** (km/h): a power law `(v / 28.7)^0.30`, equal to 1 at the fitted reference speed 28.7 km/h and above 1 for faster services (up to 100 km/h: 1.45). The data separate speed curves poorly: linear, saturating, Michaelis-Menten
  and power forms all fit within 0.01 R2; power was chosen.
* **Walk** (m): exponential `exp(-(d - 115 m) / 738 m)` beyond 115 m (2 H3 cell diameters, where the curve is 1): 0.89 at 200 m, 0.68 at 400 m, 0.30 at 1000 m, 0.08 at 2000 m. The walking distance is scaled by mode:
  bus x1.52, tram x1.42, rail x1 (people walk farther to rail).
* **Mode**: bus 0.50, tram 0.66, rail 1.
* All curves are shared by all cities; the cities differ only in the score-to-share mapping (section 5).

## 3. Census statistics (`stats`)

For each scoring and area, over the **H3 cells of the stats grid** (resolution `stats_resolution`), with the cell's level of service = the people-weighted mean of the flex cells inside it:

* `people`, `cells`, `mean_los` (people-weighted mean level of service), `density_field` (the density column used: people per km2 within 3, 4 or 5 km, whichever correlates best with the level of service).
* `correlation`: how well each census variable explains the level of service **beyond density**:
  * `r2_density`: held-out R2 (spatial blocks of H3 cells left out) of level of service explained by density alone; `r2_top`: with the top variables added; `r2_top_local`: the same top variables with
    coefficients that change from place to place (GWR, below); `n` cells; `reference_slope`: density's own slope.
  * `variables` (top 40): `name`; `gain` = held-out R2 the variable adds to density; `slope`; `influence` = its effect as a multiple of density's own effect (sign = direction); `cover` = share of people with a value;
    `res_known`; and for the top ones the **GWR** reading: `local_gain` = held-out R2 a locally varying coefficient adds over the single coefficient, `local_positive` = share of people where the local coefficient is positive,
    `local_influence` = its 10th, 50th and 90th percentile over the people (same sign everywhere vs changing sign across the area).
  * GWR (geographically weighted regression, `pycensus.stats.varying`): one local model around each anchor point (k-means centres of the cells), each fitted with distance-weighted neighbouring cells; it tells whether an effect is the same everywhere.
  * Street-network columns are in the candidate list: `streetBetweenness{1,3,10}km`, `streetHarmonicCloseness{1,3}km`, `streetLength{1,3}km`, `nNodes{1,3}km`, `streetLength_per_km2_radius_{1,3}km`,
    `nNodes_per_km2_radius_{1,3}km` (nodes with three or more edges). Meaning in `column_dictionary`.
* `potential`: the development potential. `curve`: two monotone curves between density and level of service (`field`, `x`/`y`/`sd` = level of service typical for each density; `bx`/`by`/`bsd` = the density
  typical for each level of service). `people_by_flag`: people in cells flagged `more_transit` (level of service more than one residual standard deviation below what its density usually gets) and `more_housing`
  (density more than one standard deviation below what its level of service usually carries).

## 4. How the Fit was estimated

* Data: transit share of the finest units published per city (block groups in Boston/San Francisco, dissemination areas in Toronto, blocks in Concepcion, sub-quarters in Beersheba, centralidades in
  Guadalajara, neighbourhoods/comarcas in Gipuzkoa, districts in Taipei and Hamburg), US block groups as donors for the shared curves. Transit use only against the car (transit / (transit + car)).
* Model: share of a cell = `ceiling * S^h / (S^h + L50^h)` (a saturating response of the cell's score S, shared steepness `h`), the base share where there is no service, a density control, beta-binomial likelihood.
  Shared across cities: all curves, the control coefficients, the response shape. Per city: the level and the half-way score (`L50`) of the response, and the ceiling.
* Fitted on a GPU in two steps for Concepcion and Guadalajara (class controls in the second). R2 of the final fit per city is in section 5.
* Uncertainty of the parameters (23 bootstrap replicates, units resampled; 10 runs leaving one city out): 10-90 % bands of the curves: headway at 8 min 0.50 (0.38-0.53), at 15 min 0.22, 20 min 0.18, 60 min 0.11, 120 min 0.10;
  speed at 10/50/100 km/h 0.79/1.13/1.32; walk at 200/400/1000/2000 m 0.92/0.76/0.42/0.16; bus 0.46, tram 0.64. The replicates are **not centred on the final fit** (8 min: 0.50 vs 0.63; 400 m: 0.76 vs 0.68): the replicate protocol
  is shorter than the final one, so read the bands as spread, not as intervals around the final curves. The uncertainty of a **predicted transit share** is larger than the parameter spread suggests: it is dominated by the
  residual of the units; calibrated 80 % intervals exist only for some cities.

## 5. Predicting the transit share, and R2 per city and scoring (`share_mapping_and_r2`)

The level of service is turned into a transit share with the same few-parameter mapping for both scorings: base share where there is no service; elsewhere `ceiling * S^h / (S^h + half^h)` with the shared steepness `h` (1.11), the
unit's controls term fixed from the fit, `half` fitted per city (maximising the people-weighted R2 of the units' shares) and the ceiling set so that the city's average share equals the observed one.
`fit.r2_model` is the R2 of the final fit itself (the model with its own per-city parameters); `fit.r2_share_map` and `literature.r2_share_map` use the common mapping (comparable). Cities with fewer than 8 units
have no R2 (Andorra, 7 units) and Shanghai has no sub-municipal units. **Caution**: where `ceiling` is near 1 (San Francisco, Beerseba, Gipuzkoa, Hamburg, Toronto .98) the ceiling and `half` trade off and the predicted
share changes of the scenarios are poorly determined.

| City | units | R2 Fit (final model) | R2 Fit (common mapping) | R2 Literature (common mapping) |
|---|---|---|---|---|
| Boston | 3248 | .61 | .62 | .51 |
| San Francisco | 4328 | .35 | .39 | .17 |
| Toronto | 9680 | .61 | .62 | .44 |
| Concepcion | 10266 | -.13 | -.04 | .03 |
| Guadalajara | 59 | .08 | .14 | .19 |
| Beerseba | 30 | .53 | .60 | .46 |
| Gipuzkoa | 24 | .64 | .77 | .51 |
| Taipei | 19 | -1.47 | .59 | .44 |
| Hamburg | 20 | .40 | .93 | .69 |

Shanghai: no units below the city. It takes Taipei's parameters; its level comes from the published municipality transit share (41.6 %, commuting trips by public transport, 6th comprehensive transport survey, 2019).
Taipei's and Hamburg's R2 of the final model is low because they only receive the shared default level; the common mapping refits their half-way score.

## 6. Scenarios (`scenarios.<fit|literature>.scenarios`)

For each scoring: `base`; `dial_x0.5` (the default scenario: the headway of every route multiplied by 0.5, i.e. twice the frequency, all modes); `goal_classes` (the cheapest headway changes, searched greedily on cost,
that bring every cell to the level-of-service goal of its degree-of-urbanisation class: rural cluster 15, suburban 30, semi-dense 45, dense cluster 55, urban centre 65, no goal for low-density rural; no route beyond
3 times its frequency); `share_classes` (the same for a transit share goal per class, 5/7/10/14/18 %, through the city's share mapping; absent where there is no mapping). Per scenario and area: `people`, `los`
(people-weighted level of service), `los_change` vs base, `share` and `share_change` (predicted transit share; `null` without a mapping), and per scenario `vehicles` (bus, tram, rail needed) and `cost_usd` (vehicles at
the country's price: bought new, a reasonable assumption, not a quote), and for goal scenarios `steps`, `cells_below_goal`, `people_below_goal` and the `route_factors` (headway multiplier of each changed route).
The goals were set for the literature scale: under the Fit scoring many more cells stay below their goal (a given service scores lower), so compare `people_below_goal` as well as the changes.

## 7. Cautions

* The Fit scoring is calibrated to transit shares; levels of service of the two scorings are on different scales and must not be compared in absolute value across scorings, only the ranking, the changes and the R2.
* The scenario shares are predictions from a model with city-level parameters fitted on few units for several cities (R2 near zero in Concepcion and Guadalajara): use the level-of-service changes for those.
* The ranking in `index.json` is by mean level of service; the published transit shares (where any) are in each city file.

## 8. What "level of service" (LOS) is, end to end

**One stop pattern** (a route direction at a stop: mode, headway h in minutes, commercial speed v in km/h). Mode: 0 bus, 1 tram, 2 rail.
* Stop score: `SS = MRC(mode)^w_mode * V(v)^w_speed * H(h)^w_headway` (aggregation "product", Fit) or `SS = min(1, (MRC^w_mode * V^w_speed)^(1/(w_mode+w_speed)) * H^w_headway)` (aggregation "nested", Literature). All weights are 1.
  Zero if any factor is zero. The Fit does not cap SS at 1 (`cap` false: a service faster than the reference scores above it); the Literature caps it at 1.
* Walk decay: with walking speed 1.3 m/s, t = distance / 1.3 / 60 (min), plateau tp = plateau_m / 1.3 / 60, `t0 = t0_base[mode] * (1 + k * SS)`, `u = max(t - tp, 0) / t0`, `D = 1` if t <= tp else the walk curve of u.
* Level of service of the pattern at a place: `PTLOS = SS * D`.
**One H3 cell** (resolution 11 in the cities, 10 in the US; res 8 for far cells): `v = max over the stations within reach (up to K nearest stations, walking distance on the street network) and over the stations' stop patterns of SS * D`.
The Fit then applies the output transform `LOS = 100 * min(1, ln(1 + v / eps) / ref)` (eps 0.8047, ref 0.8077: the log of the best value, scaled so the 95th percentile of the cells is about 1); the Literature shows `LOS = 100 * v`.
Code: `transitlos.flex.scoring` (numpy), `flexcore.c` (C), `frontend/score.js` (browser): the same formulas.

**Parameters of the two scorings** (`flex/presets/city_score.json`; exact values also in `stats.json` -> `scoring_functions`):

| | Fit | Literature |
|---|---|---|
| MRC (bus, tram, rail) | 0.5007, 0.6627, 1.0 | 0.8, 0.894, 1.0 |
| aggregation | product (weights 1), no cap | nested (weights 1), cap 1 |
| speed curve V(v) | `(min(v,100) / 28.717)^0.2992` | Hill: `m v^n / (v^n + kk^n)`, m = 1 + 0.15 = 1.15, n = 2, kk = 30 (1.15 - 1)^(1/2) = 11.62 (anchor 30 km/h) |
| headway curve H(h) | pieces: 1 up to 5.4805 min; elasticity e1 = 1.2385 from 5.4805 to 15 min, e2 = 0.6702 from 15 to 40, e3 = 0.1272 beyond: `H = prod_i (clip(h, lo_i, hi_i)/lo_i)^(-e_i)` | 1 up to h_sat = 5 min, then `exp(-eps_sat ln(h/5) - (h_q/2) ln(h/5)^2)`, h_p = -0.0658, h_q = 0.1563, eps_sat = h_p + h_q ln 5 |
| walk | `D = exp(-(x - 114.8) / 737.83)` for x > 114.8 m, else 1, where x = d * 10 / t0_base[mode] (metres rescaled by mode; k = 0, plateau 0) | `D = (1 + u)^(-1)` (p_shape 1), plateau 200 m, k = 2.5 |
| t0_base (bus, tram, rail), min | 6.565, 7.058, 10.0 | 6.6, 14.55, 9.4 |
| walking speed | 1.3 m/s | 1.3 m/s |
| output | `100 * min(1, ln(1 + v/0.8047)/0.8077)` | `100 * v` |

The Fit curves are estimated from the transit-share data only (no literature priors). The walk curve is 1 at 2 H3 cell diameters (about 303.5 m at res 10) in the US maps, and the headway curve is 1 at the minimum headway; flat below.
The Custom score of the map edits `curve_specs` (kinds: walk exp / lomax / gauss, speed power / linear / none, headway pieces) with the same formulas (`transitlos.flex.curve_specs`, `score.js FlexCurves`).

**There are exactly two level-of-service scorings, Fit and Literature; each is one function used for every city.** Nothing else (no third "map default" score) is shown: the top bar of a city page, the globe circles and the metro ranking all show the level of service of the chosen scoring, Fit by default.
* The city numbers to use in ranking plots are in `stats.json` -> `level_of_service_by_city.<city>.Fit` and `.Literature`: the population-weighted mean of the cells' level of service over the UN metro area at resolution 9, base scenario. They are identical to `cities.<city>.scorings.<Fit|Literature>.metro.mean_los` and to the number the city page shows in its top bar for the chosen scoring (checked on the pages for 7 cities). Fit values are also in `ranking.levels.metro[].mean_population`.
* The Scoring-tab rows (`scoring_tab_rows[].los_fit / los_literature`, e.g. Boston 22.3 / 52.1) come from a different code path (the Scoring tab of the page) and are NOT the same numbers; do not mix them with the ones above in one plot. Why they differ is not established.
The area mean is always the **population-weighted mean of the cells' LOS** (`sum(people * LOS) / sum(people)`); the median is the weighted median. It follows the Area selector (metro, official, municipality, core), the weight column and the mean/median setting of the Ranking tab.

## 8b. How the combinations of mode, headway, speed and distance are computed and stored

The score of a cell depends on a *combination* (mode, headway, speed, walking distance) for every station it can reach, and the scoring changes (Fit, Literature, Custom, scenarios). So the pipeline stores the combinations once, in compact tables, and recomputes any scoring from them in milliseconds (C core on the server, JavaScript in the browser, same formulas).
Code: `transitlos.flex.profiles` (GTFS -> station profiles), `cells.py` + `flexcore.c` (street search -> cell stations), `export.py` (binary files), `frontend/score.js`, `retime.py` (scenarios).

**1. From GTFS to station profiles (`profiles.py`).**
* Feeds: every usable GTFS of the territory (duplicate copies of one service dropped, larger kept); the analysis day is Wednesday 2026-10-07 inside the window 2026-10-01..15, departures between 06:00 and 22:00 (`START`, `END`; T = 16 h). Stops within 150 m are grouped into one **station** (strict: no two stops of a station farther than 150 m apart).
  Each route gets a mode from its GTFS `route_type` (0 bus, 1 tram incl. BRT/light rail, 2 rail incl. metro; mode tiers are nested: a rail-tier candidate may also use faster lower-tier trips only if it keeps the tier rule of `direction_subset`).
* For every station and every **mode tier** and every **minimum trip speed** in steps of 5 km/h (`SPEED_STEP`), the departures that qualify (trips at least that fast, of that tier or better) form a **candidate**: `(mode, cutoff, headway, speed)`.
  * Headway of a direction from its sorted departure times t_1..t_n in the window T: `h = (sum (t_{i+1}-t_i)^2 + (t_1 + T - t_n)^2) / T / 60` minutes (the expected wait times 2; circular wrap-around); the station's headway is the better (smaller) of its two directions (feed groups with different calendars are scored on their own and also pooled).
  * Speed = sum of the distance / sum of the travel time of those departures around the station (`speed_method`: straight-line distance over a window of 15 min on both sides of the stop by default; shape or trip distance are options), in km/h.
  So a busy station has many candidates (for example rail at 4 min / 35 km/h, bus at 6 min / 15 km/h, bus at 12 min / 22 km/h), because a faster, rarer service can beat a slower frequent one depending on the scoring.
* **Selection of at most P profiles per station** (P = 20 in the city maps, K and P are in each city's `meta.json`; the code default is 10) (`core.select_profiles`, C): (a) optional floors (headway above `h_max`, speed below `v_min`, default stop score below `s_min`: all OFF by default, nothing is dropped for being bad); (b) **dominance**: a candidate is dropped if another one of the same station is at least as good in headway (tolerance 10 %), speed (5 %) and mode;
  (c) the **cap** keeps a diverse set that prefers good values: the equilibrium candidate, the tolerant extremes (band tau 0.30 of the normalised 0..1 subset score) of 1, 2, 3 axes (headway, speed, mode), every mode present, then a diversity fill (quality exponent gamma = 2; a candidate closer than delta = 0.05 to a chosen one is a near-copy and is not added).
  Result: `stop_mode` (int8 [S*P], -1 empty), `stop_h` (float32 minutes), `stop_v` (float32 km/h), `stop_np` (int32 [S]: number of profiles of the station).

**2. From stations to cells (`cells.py`, `flexcore.c`).**
* The stations are snapped to the street network (stations farther than 300 m from a street are not used). A **multi-source Dijkstra** runs on the walking graph where every node keeps up to Kc = 24 labels, one per station (a label = a station reached with its walking distance), pruned by dominance (a station reached farther away and with a worse best profile than another label is dropped); walking is limited to 1,500 m.
* Each H3 cell (resolution 11 in the cities, 10 in the US, 8 for far cells) takes the walking distance to each station from the street edges that cross the cell (distance to the edge touch point plus the distance inside the cell). From up to Kcand = 48 candidate stations per cell the same floors + dominance + cap keep at most **K = 15 stations per cell**.
  Result: `cell_station` (int32 [nc*K], -1 empty) and `cell_dist` (uint16 [nc*K] metres, 65535 empty); a flag per cell records whether the cap, the candidate limit or the search limit was hit (`flag`, `cropped`). Cells also get `cell_counts` (float32 [nc*ncol]: population first, then jobs and other counts) and `cell_geom` (float32 [nc*14]: centre and 6 vertices) so the browser can draw and weight them.
* So the combinations stored per cell are up to K x P = 15 x 20 = 300 (station, profile) pairs, with the distance of the station; per station up to 20 profiles; per city nc cells (Boston 522,049 cells and 5,157 stations; Hamburg 2.07 M cells; Shanghai 4.16 M cells and 63,735 stations; all at res 11 with K = 15, P = 20). Files are gzipped (`*.bin.gz`) and unpacked in the browser.

**3. Scoring any scheme from the tables (`frontend/score.js`, `flexcore.c`, `scoring._cell_values`).**
* Stop scores are computed per (station, profile): `ss[s,p] = stop_score(mode, h, v)` (section 8). For each cell and each of its K stations and each of the station's profiles: `value = ss * walk_decay(distance, ss, mode)`; the cell value is the **maximum** over all pairs (then the output transform, section 8). A new scoring therefore costs S*P stop scores plus nc*K*P multiplications (5-10 ms per 10,000 cells in C).
* The same tables give the **catchment**: the winning pair of a cell (its best station) gives that station the cell's population and jobs (`catchment.py`); changing the scoring can change which stop wins.
* The browser recolours only the cells on screen, and the stats are computed on the H3 resolution 9 grid as the people-weighted mean of the cells inside.

**4. Scenarios (`retime.py`, `flex_scenarios.js`, `scenarios.py`).** Changing a route's headway (dial x0.5, goal, target share) re-times the departures of that route (`departures`: arrays t, sec, rank, dist, tm, route, grp), recomputes the headway and candidates of every station it serves with the same formulas, re-selects the P profiles (same cap) and re-scores the cells; the cost is the extra vehicles and operation (vehicle price by country, annual operating cost) needed: `cost` of the Scoring tab.

## 9. Transit share from the level of service, and applying it to a new city

* Cell share (`flex/run_scenarios.py share_of`, `transitlos.flex.share_fit.unit_share`): with s = LOS/100: `share = 0` -> `base` where s = 0; else `share = min(0.999, ceiling * s^g / (s^g + half^g))`, shape g = 1.112 (shared by all cities).
  A unit's share (census block group, district...) = people-weighted mean of its cells' shares. In the fitted model the ceiling and the base carry a unit offset from the census controls (density, class controls where used): `share_cell = sigmoid(logit(ceiling) + offset_unit) * frac`.
* Parameters per city (`stats.json` -> `share_mapping.<city>.fit|literature`: `half`, `ceiling`, `base`, `shape`, `r2_share_map`, `units`): half-way score `half`, ceiling, base share; pooled values (`pooled_average_only`: Fit half 0.364, Literature 1.088) for a city with no unit data.
  R2 per city = people-weighted R2 of predicted vs observed unit shares (transit against car only): `1 - sum w (obs - pred)^2 / sum w (obs - mean)^2` (`share_fit.r2`).
* **The map's level**: the published metro-wide transit share of the territory sets the ceiling again: `ceiling = (published * sum(people in metro) - sum(people with s = 0 * base)) / sum(people with s > 0 * share at ceiling 1)`, clipped to [0.001, 0.999]
  (`run_scenarios.py run`; so the mean predicted share of the base metro equals the published share; Andorra and Shanghai keep their own ceiling and are not calibrated). The score-to-share link is then used for scenarios: share after a change, score needed for a goal share (`score_for_share`: `s = half * (q/(1-q))^(1/g)`, q = target/ceiling).
* **New city: what is needed**: (1) the transit network as GTFS (all agencies) and the OpenStreetMap walking network of the area -> stops, headway and speed per stop pattern, cell-to-station distances; (2) the census/population grid of the area at the finest resolution (pycensus, with the census columns for the statistics);
  (3) the published transit share of the metro (or finer units with transit and car counts for a local half-way fit); (4) the shared Fit curves (`city_score.json`, nothing else to fit); then: export the cells (`transitlos.flex.export`), compute LOS, set `half` to the pooled Fit value (or fit it to the units: `share_fit.fit_half`), set the ceiling from the published share.
  With units and shares, `fit_cities.py` refits the per-city level and half-way; the curves stay shared.

## 10. `stats.json`: what is in it and how to redraw the tabs

Top-level keys:
* `scoring_functions.<Fit|Literature>`: `params` (all parameters of section 8 without the long tables; the tables' sizes in `table_curves`) and `curves`: `headway` {minutes[], value[]}, `speed` {kmh[], value[]}, `walk` {metres[], stop_score (0.5), value{bus,tram,rail}[]} -> **the curve plots** (x vs value, Fit and Literature together; headway on a log x).
* `share_mapping.<city>`: per city `units` (number of transit-share geometries = the number shown in the circle plot), `fit` / `literature` {`half`, `ceiling`, `base`, `shape`, `r2_share_map`, `r2_model`} and `pooled_average_only` -> **share-curve plots** `share(s) = ceiling * s^g/(s^g + half^g)`, s from 0 to 1.
* `scoring_tab_rows.table[]` (one row per city; the Scoring tab's table and the globe's Scoring tab): `city`, `observed` (published transit share), `r2_fit`, `r2_literature`, `r2_census` (R2 of the census-only reference), `r2_*_est` (true when the R2 is an estimate), `share_fit` / `share_literature` (predicted share of the base metro),
  `los_fit`, `los_literature`, `value_musd` (value of the network, million USD at PPP: money options Real = x `price_level`, Price adjusted = as is, Income adjusted = / `mean_income`), `n_areas`, `km2`, `people_all`, `ceiling_fit`, `half_fit`,
  `scen.<Fit|Literature>.<base|dial|goal|share>` = {`los`, `share`, `cost` (USD), `people`}: the scenario comparison (base; dial = all routes with half the headway; goal = the investment to reach the goal class; share = the investment for the target share).
  **Explained-share donut**: `r2_fit` (or `r2_literature`) of each city weighted by `people_all`; the count shown is `n_areas`. **Scenario bars**: `scen` values per scoring (Show: Share / LOS / Value and investment, per total / per 1,000 people / per km2 using `people` and `km2`).
* `ranking`: the globe's Ranking tab: `levels` (per area level `metro`, ... a list of places with `mean_population`, `median_population`, `mean_unweighted`, `w_population`, `transit_share`, `vkm`, `cap`, `veh`, ... per scoring), `weights`, `money` factors (`mf` per place: real, price, income per million PPP).
* `cities.<city>`: the statistics of section 3 per scoring and area: `scorings.<Fit|Literature>.<metro|official|municipality|core>` = {`cells`, `people`, `density_field`, `mean_los`, `correlation`, `potential`}.

**Potential dots** (`cities.<city>.potential_dots`, every city except Shanghai until its rebuild finishes): `scorings.<Fit|Literature>.<area>` (areas metro/official, municipality, core) holds parallel arrays `lnd` (natural log of people per km2, 2 decimals), `los` (level of service, 1 decimal), `pop` (people in the cell, integer) and `flag` (0 none, 1 more transit, 2 more housing; 2 sd from the curve). `density_field` names the density column, `cells` is the true number of cells and `dots` the number kept (max 8000, flagged first, seeded sample; no coordinates). To redraw the Potential scatter plot `los` against `lnd` (size by `pop`, colour by `flag`) and overlay `potential.curve`.

**Potential tab** (`cities.<city>.scorings.<s>.<area>.potential`): `curve.field` (density column), `curve.x` = log density (natural log of people per km2) at 60 points and `curve.y` / `curve.sd` = typical LOS and its residual standard deviation at that density (the forward curve LOS | density);
`curve.bx` / `curve.by` / `curve.bsd` = log density typical for each LOS (the backward curve, drawn with LOS on x). Plot: LOS vs log-density scatter of the cells (not in the file: the cells come from `<city>/flex_web/<city>/stats_scoring.json` on the maps), the curve, and the dotted 1 sd / dashed 2 sd lines `y +- sd`, `y +- 2 sd`.
`people_by_flag`: {`more_transit`, `more_housing`} people in flagged cells (default threshold 2 sd).
Definitions (`transitlos.stats.potential`): the forward curve is a spline through the weighted means of 40 quantile bins of log density, made monotone (isotonic, pool-adjacent-violators); the backward curve is its inverse fitted the same way; sd = weighted residual standard deviation.
Transit potential of a cell = `typical LOS at its density - its LOS`; housing potential = `typical density at its LOS / its density`. A cell is `more_transit` when its transit potential exceeds z sd of the forward curve (z = 2; only cells with density > 1000 per km2), `more_housing` when the housing potential exceeds z sd of the backward curve. Only cells with LOS > 0, density > 0 and at least 24 rows are used.

**Correlation tab** (`...correlation`): `n` cells, `r2_density` (held-out R2 of LOS from density alone), `r2_top` (density + the top variables), `r2_top_local` (the same with locally varying coefficients), `reference_slope` (density's own slope), `variables[]` (sorted by `gain`, top 500 in the maps, top 40 here): `name`, `gain`, `slope`, `influence`, `n`, `cover`, `cover_ok`, `res_known`,
and for the top ones `local_gain`, `local_positive`, `local_influence` [p10, p50, p90], `local_map` {lon[], lat[], influence[]} (the GWR anchors, to map the local effect). Plots: horizontal bars of `gain` (or `influence`, signed) per variable, with a search/highlight by name; for the GWR: p10-p50-p90 range per variable and the local map as points coloured by `influence`.
Procedure (`transitlos.stats.correlation.correlation`): cells with LOS, density > 0 and people > 0 (at most 60,000, random sample); groups = H3 parents of the cells at the coarsest resolution from 4 to 8 with at least 8 groups (whole groups are held out, never split). Density model: weighted ridge regression of LOS on a cubic spline basis (6 knots at quantiles) of log density;
for every candidate variable x (at least 70 % of the cells with a value; missing = weighted mean; columns whose polygon resolution is below the medium level are skipped where the source resolution is known): `gain = R2_heldout(spline(log d) + spline(x, 4 knots)) - R2_heldout(spline(log d))`,
`slope` = partial slope of LOS on the standardised x controlling for the density basis (points of LOS per standard deviation of x), `influence = slope / reference_slope` (`reference_slope` = points of LOS per standard deviation of log density alone; 1 = as strong as density, negative = opposite). Held-out R2 = leave-group-out cross-validation: `1 - sum w (y - yhat)^2 / sum w (y - ybar)^2` with the predictions made by models fitted without the group.
Candidate variables are the relative census columns (shares, rates, medians, densities, street-network columns, over/under-estimation columns) chosen by the simplified census template; the maps list up to 500, ordered by gain, with a name search.

**GWR** (`pycensus.stats.varying.gwr_fit`, `gwr_heldout_r2`): for the top `local_top` variables (12 in the report; 100 on the maps) the model is `LOS = b0 + b_d (log d - mean) + b_x x` fitted around `anchors` points (60; k-means centres of the cells' coordinates, projected with the mean-latitude cosine) each with its `neighbours` nearest cells (1,200; adaptive bandwidth h = distance to the farthest neighbour),
bisquare weights `k = (1 - (dist/h)^2)^2` times the people weight, ridge toward the global coefficients: `beta(a) = argmin sum_i w_i k_i (y_i - A_i beta)^2 + lambda ||beta - beta_global||^2` (lambda = 1e-3 * number of neighbours, plus 1e-3 ridge). A cell takes the coefficients of its nearest anchor.
`local_gain` = held-out R2 (same spatial blocks) of the GWR minus that of the single-coefficient model; `local_positive` = people-weighted share of cells where the local coefficient of x is > 0; `local_influence` = the weighted 10th/50th/90th percentile of `b_x * sd(x) / reference_slope`.

## 11. UN geometries

The `metro` area is the **functional urban area** and `core` the **urban centre** of the United Nations Degree of Urbanisation (endorsed by the UN Statistical Commission in 2020), as published by the European Commission's Joint Research Centre: GHS-FUA (functional urban area = urban centre plus the commuting zone; boundaries R2019A on 2015 population; the only global release) and GHS-UCDB R2024A (urban centre: contiguous 1 km cells with at least 1,500 inhabitants per km2 or 50 % built-up and at least 50,000 inhabitants; population 2025).
Loaded by `pycensus.geometry.census_units.worldwide.un_metro_areas` (`find(name, country=...)`, `find(point=...)`, `for_aoi`); interior holes are filled and separate parts stay separate. The files are `<city>/results/area_mask_un.geojson` / `area_lines_un.geojson` (not in the report).
`official` = the official metropolitan area or region of the country (from the country's own geometry); `municipality` = the municipality of the city.

## 12. How to build the presentation plots

* One city, level of service map: not from this report (geographic data stays on the maps); cite the page `csnetwork/<city>/`.
* Curves (headway, speed, walk), Fit vs Literature: `stats.json` -> `scoring_functions.*.curves`; headway on a log x axis, 3 lines (bus, tram, rail) for walk. State that Fit is estimated from data only.
* Share vs score per city: `share_mapping.<city>`; R2 per city bars: `scoring_tab_rows.table[].r2_fit / r2_literature / r2_census` (mark `r2_*_est` ones as estimates); published vs predicted share: `observed` vs `share_fit` / `share_literature`.
* City ranking by LOS: `ranking.levels.metro[]` (`mean_population` = population-weighted mean LOS per scoring; the globe page uses the top-bar number, section 8, number 3).
* Scenario comparison: `scoring_tab_rows.table[].scen`; money per section 8 / `value_musd` and `mf`.
* Potential: scatter from the maps' `stats_scoring.json` or only the curves here; Correlation: bars from `variables[]`; GWR: p10/p50/p90 whiskers and `local_map`.
* Always say which scoring (Fit or Literature), which area (metro = UN functional urban area) and which weight (people) a number refers to.

## 13. Cautions about this document

Section 8b describes the method from the docstrings and config defaults of `profiles.py`, `core.py`, `cells.py`, `flexcore.c` and `retime.py` (code defaults P = 10, K = 15, Kc = 24, Kcand = 48, tau 0.30, gamma 2, delta 0.05, dominance tolerances 10 % / 5 %, 1,500 m walk limit, window 06:00-22:00); the cell resolution and the speed method actually used per city are in `meta.json` of each city (`cell_res`, `build_params`). The mode-tier rule and the exact cap algorithm were summarised, not re-derived.
The formulas in sections 8 to 10 were written from the code of 2026-12-15 (`transitlos.flex.scoring`, `curve_specs`, `share_fit`, `run_scenarios`, `transitlos.stats.potential`, `correlation`, `pycensus.stats.varying`). The unit-offset form of the fitted share (section 9), the exact definition of the top-bar number and the
Fit value of `speed` below 100 km/h were not re-derived line by line; check the code before quoting them as exact.
