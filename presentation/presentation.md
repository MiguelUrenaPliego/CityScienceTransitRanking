---
marp: true
theme: default_theme
paginate: true
html: true
header: " "
footer: " "
math: katex
---

<!-- _class: title -->
<h1></h1>
<h2></h2>

---
# About me

<div class="body">
<div style="display: flex; gap: 1.5rem;">

<div style="flex: 2;">

<img src="figures/Miguel.jpg" style="flex: 1; width: auto; height: 50%; object-fit: contain;"/>

</div>

<div style="flex: 2; font-size: 1.2em; margin-top: -3rem">

- [Miguel Ureña Pliego](https://miguelurenapliego.github.io/) 

- PhD student in Transportation Engineering at TU Munich

- Research affiliate @ City Science

- No driver's licence 
(but licence to build roads)

- I like cats 

</div>

</div>
</div>

---
<!-- _class: app -->
# Level of service in Cambridge

<a class="yt" href="https://www.youtube.com/watch?v=srvqGx2HxDA&list=PLdxKi6kbAWz5mVnFC6jRhiRY_vTVyOCsq&index=3" target="_blank">▶ Video: last time</a>

<iframe src="html/cambridge_los_map.html" style="height: 540px;"></iframe>

---

# Level of service

<div style="flex: 1; display: flex; justify-content: center; align-items: center; font-size: 1.6em;">

$$
\text{Level of service} = \text{Stop quality} \times \text{Distance}
$$

</div>

---

# Level of service

<div style="flex: 1; display: flex; justify-content: center; align-items: center; font-size: 1.6em;">

$$
\text{LOS} = 
\overbrace{\text{headway} \cdot \text{mode} \cdot \text{speed}}^{\text{Stop quality}}
\times \text{distance}
$$

</div>

---

# Level of service

<div style="flex: 1; display: flex; justify-content: center; align-items: center; font-size: 1.4em;">

$$
\underbrace{\text{LOS}}_{[0, 1]} = 
\overbrace{
\underbrace{\text{headway}}_{[0, 1]} \cdot
\underbrace{\text{mode}}_{[0, 1]} \cdot
\underbrace{\text{speed}}_{[0, 1]}
}^{\text{Stop quality}}
\times \underbrace{\text{distance}}_{[0, 1]}
$$

</div>

---
<!-- _class: app -->
# Scoring functions

<iframe src="html/scoring_shapes.html"></iframe>

---
<!-- _class: app -->
# What we store

<iframe src="html/h3_cell_combos.html"></iframe>

---

<!-- _class: app -->
# Score of a cell

<iframe src="html/cell_score.html"></iframe>

---

# Data sources

<div class="body">
<div class="cards">

<div class="card">

### Public transport timetables
<p>GTFS: <a href="https://mobilitydatabase.org">Mobility Database</a> · local agencies · inferred from PDFs · Wikipedia</p>
</div>

<div class="card">

### Population & socioeconomics
<p>WorldPop · national census data · <code>pycensus</code> Python package</p>
</div>

<div class="card">

### Transit shares
<p>City surveys, where they exist</p>
</div>

<div class="card">

### Buildings
<p>Cadastre · Global Building Atlas (GBA)</p>
</div>

<div class="card">

### Costs
<p>Transit Costs Project</p>
</div>

<div class="card">

### Streets
<p>OpenStreetMap</p>
</div>

</div>
</div>

---

<div class="big-center" style="font-size: 1.7em;">

$$
\text{Level of service} \xrightarrow{\;\;f(\text{level})\;\;} \text{Transit share}
$$

</div>

---

# From level of service to transit share

<div class="big-center" style="gap: 2.5rem; font-size: 1.2em;">

<div style="flex: 1.6; text-align: center;">

$$
\text{transit share} = \text{ceiling}\cdot\frac{\text{LOS}^{\,g}}{\text{LOS}^{\,g}+\text{half}^{\,g}}
$$

<div style="font-size: .75em; opacity: .85; line-height: 1.7;">Below the base → <b>base</b></div>

</div>

<div style="flex: 1.2; text-align: left; font-size: 17pt; line-height: 1.55; border-left: 1px solid #555; padding-left: 1.6rem;">
<div style="font-size: 20pt; font-weight: 700; margin-bottom: .3rem;">Fitted</div>
<div><b>ceiling</b> · maximum share</div>
<div><b>half</b> · LOS at half the ceiling</div>
<div><b>g</b> · steepness (shared)</div>
<div><b>base</b> · share with no service</div>
<div style="font-size: 14pt; opacity: .75;">Concepción 0.42 · Guadalajara 0.29 · others ≈ 0</div>
</div>

</div>

---
<!-- _class: app -->
# Transit share by LOS

<iframe src="html/share_curves.html"></iframe>

---
<!-- _class: fit-table -->

# What is fitted?

<div class="body">

| Function | Parameters | Meaning | Data |
|---|---|---|---|
| **Headway** | $h_0,\ e_1,\ e_2,\ e_3$ | start of decay and elasticity in 3 ranges | GTFS departures |
| **Speed** | $v_0,\ b$ | reference speed and power | GTFS stop times |
| **Distance** | $d_0,\ s$ | plateau and decay scale | OSM street network |
| **Mode** | $m_{bus},\ m_{tram}$ | weight of bus and tram (rail = 1) | GTFS route type |
| **f(level)** | $\text{base},\ \text{half},\ \text{ceiling}$ | share with no service, score at half the max share, max share (per city) | transit share per census unit |

</div>

---

# Fitting the scoring functions

<div class="body" style="align-items: center;">

<div style="font-size: .64em; text-align: center;">

$$
H(h_0, e_1, e_2, e_3) \cdot V(v_0, b) \cdot D(d_0, s) \cdot M(m_b, m_t)
\xrightarrow{\;f(\text{base},\ \text{half},\ \text{ceiling})\;}
\textcolor{#3ddc97}{\text{transit share}}
$$

</div>

$$
\min_{\theta}\ \sum_{\text{units}} w_u \big(\textcolor{#3ddc97}{\text{observed}_u} - \text{predicted}_u(\theta)\big)^2
$$

</div>

---
<!-- _class: app -->
# What level of service explains

<iframe src="html/r2.html"></iframe>

---
<div class="big-center">

# The City Science Transit Ranking

</div>

---
<!-- _class: app -->
# Bottom cities

<iframe src="html/ranking.html?hide=3"></iframe>

---
<!-- _class: app -->
# Bottom cities

<iframe src="html/ranking.html?hide=2"></iframe>

---
<!-- _class: app -->
# The ranking

<iframe src="html/ranking.html?hide=0"></iframe>

---
<!-- _class: app -->
# The ranking and its value

<iframe src="html/ranking_values.html"></iframe>

---
<!-- _class: app -->
# Propensity to use transit

<iframe src="html/ranking_propensity.html"></iframe>

---
<!-- _class: app -->
# Scenarios

<iframe src="html/ranking_scenarios.html"></iframe>

---
<!-- _class: app -->
# Development potential

<iframe src="html/potential.html"></iframe>

---
<!-- _class: app -->
# What correlates with LOS?

<iframe src="html/correlation.html"></iframe>

---
<!-- _class: full -->

<iframe id="live" data-src="https://cstransitlos.media.mit.edu/csnetwork/"></iframe>
<script>
(function () {
  var f = document.getElementById("live"), svg = f.closest("svg") || f.closest("section"), t = null;
  function sync() {
    var on = svg.classList.contains("bespoke-marp-active");
    if (on && !f.getAttribute("src") && !t) t = setTimeout(function () { t = null; f.setAttribute("src", f.dataset.src); }, 400);
    if (!on) { if (t) { clearTimeout(t); t = null; } if (f.getAttribute("src")) f.removeAttribute("src"); }
  }
  setInterval(sync, 300); sync();
})();
</script>

<div class="nav">
<button title="Previous slide" onclick="var n=parseInt(location.hash.slice(1))||1; location.hash='#'+Math.max(1,n-1)">‹</button>
<button title="Open in a new tab" onclick="window.open('https://cstransitlos.media.mit.edu/csnetwork/','_blank')">↗</button>
<button title="Next slide" onclick="var n=parseInt(location.hash.slice(1))||1; location.hash='#'+(n+1)">›</button>
</div>

---

# Open-source packages

<div class="body">
<div class="cards">

<div class="card">

### [pyCensus](https://github.com/CityScope/pyCensus)
<p>Census and population data</p>
</div>

<div class="card">

### [pyGTFSHandler](https://github.com/CityScope/pyGTFSHandler)
<p>Download and process GTFS timetables</p>
</div>

<div class="card">

### [transitLOS](https://github.com/CityScope/transitLOS)
<p>Transit level of service</p>
</div>

<div class="card">

### [UrbanAccessAnalyzer](https://github.com/CityScope/UrbanAccessAnalyzer)
<p>Isochrone maps and access to services</p>
</div>

<div class="card">

### [geohierarchy](https://github.com/CityScope/geohierarchy)
<p>Geographic hierarchies</p>
</div>

<div class="card">

### [TransitLOSStudies](https://github.com/CityScope/TransitLOSStudies)
<p>Studies built on transitLOS</p>
</div>

</div>
</div>

---
<!-- _class: last -->
# Questions?
## Thank you!

<div style="flex: 1; font-size: 1.05em; margin-top:-5rem">

Miguel Ureña Pliego
Contact: miguelup@mit.edu

Github: [MiguelUrenaPliego](https://github.com/MiguelUrenaPliego)
LinkedIn: [miguel-urena-pliego](https://www.linkedin.com/in/miguel-urena-pliego)

</div>

<div style="position:absolute; left:80px; top:520px; text-align:left; font-size:0.9em;"><p style="text-align:left; margin:0;">Presentation:<br><a href="https://miguelurenapliego.github.io/CityScienceTransitRanking/">miguelurenapliego.github.io/CityScienceTransitRanking</a></p></div>
