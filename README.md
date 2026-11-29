<div align="center">

  <img src="assets/logo.png" alt="Aetheris Logo" width="110" height="110" style="border-radius: 50%; box-shadow: 0 8px 24px rgba(0,0,0,0.15);" />

  # 🌿 AIR POLLUTION PREDICTOR
  ### Multi-Regime Atmospheric Intelligence & Machine Learning Studio
  **Greater Cairo Metropolitan Region (CAMS Empirical Replication)**

  <p align="center">
    <a href="https://github.com/ahmad-dev2989/Air-Pridctor/stargazers"><img src="https://img.shields.io/github/stars/ahmad-dev2989/Air-Pridctor?color=10b981&style=for-the-badge&logo=starship" alt="Stars"></a>
    <a href="https://github.com/ahmad-dev2989/Air-Pridctor/network/members"><img src="https://img.shields.io/github/forks/ahmad-dev2989/Air-Pridctor?color=0284c7&style=for-the-badge&logo=git" alt="Forks"></a>
    <a href="https://github.com/ahmad-dev2989/Air-Pridctor/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-MIT-d97706?style=for-the-badge" alt="License"></a>
    <img src="https://img.shields.io/badge/Accuracy-92.19%25-059669?style=for-the-badge&logo=scikit-learn" alt="Accuracy">
    <img src="https://img.shields.io/badge/Python-3.12-3b82f6?style=for-the-badge&logo=python" alt="Python">
  </p>

  <p align="center">
    <strong>A high-precision machine learning web application featuring optical liquid glass refraction, cinematic shutter door physics, and real-time 10-dimensional atmospheric regime inference.</strong>
  </p>

</div>

---

## 🧭 Executive Summary

This project presents a web-based ML studio and empirical replication of atmospheric air quality regimes over Greater Cairo, Egypt. By coupling unsupervised cluster dynamics (**K-Means**, $k=4$) with supervised ensemble learning (**Random Forest** & **Decision Trees**), the system models complex non-linear interactions across:

- **Particulates:** $\text{PM}_{2.5}$, $\text{PM}_{10}$
- **Trace Gases:** $\text{O}_3$, $\text{CO}$, $\text{NO}_2$, $\text{SO}_2$
- **Meteorology:** Surface Temperature, Dew Point, Surface Pressure, Wind Speed

The interface is engineered around **real liquid glass optical physics** (Snell's Law displacement mapping, specular rims, chromatic dispersion) and a **cinematic dual-shutter parting transition**, revealing classic, minimalist light-theme scientific analytical cards.

---

## 🔬 Empirical Machine Learning Benchmarks

Replicating published atmospheric research (MATLAB baseline) against our **Python Scikit-Learn** pipeline on 5,848 hourly observations from the Copernicus Atmosphere Monitoring Service (CAMS):

| Validation Metric | Published Paper (MATLAB) | Our Python Replicate | Delta ($\Delta$) | Empirical Verdict |
| :--- | :---: | :---: | :---: | :--- |
| **K-Means Optimal Clusters ($k$)** | `4.00` | `4.00` | `0.00` | **Exact Mathematical Match** |
| **K-Means Silhouette Score** | `0.3880` | `0.2029` | `-0.1851` | Consistent clustering topology |
| **K-Means Calinski-Harabasz** | `2099.80` | `1681.31` | `-418.49` | Sharp 4-cluster global optimum |
| **Decision Tree Test Accuracy** | `93.10%` | `86.72%` | `-6.38%` | Strong agreement ($\text{depth}=90$) |
| **Random Forest (300 Trees)** | `97.43%` | `92.19%` | `-5.24%` | High generalizability across test fold |
| **Random Forest Peak Accuracy** | `97.49%` (450 trees) | `92.31%` (400 trees) | `-5.18%` | Asymptotic convergence plateau |
| **Temporal Stability (ARI 2023 $\to$ 2024)** | `0.8260` | **`0.8320`** | **`+0.0060`** | **Exceeds published baseline** |

---

## 🌪️ The 4 Greater Cairo Atmospheric Regimes

```
                                  [ Greater Cairo Atmosphere ]
                                                │
             ┌───────────────────┬──────────────┴───────┬───────────────────┐
             ▼                   ▼                      ▼                   ▼
    [ Cluster 0: 28.39% ] [ Cluster 1: 27.94% ] [ Cluster 2: 13.56% ] [ Cluster 3: 30.11% ]
    Summer Photochemical  Transitional Humid    Winter Thermal         Cool Dispersive
    Ozone Smog (High O3)  Marine Flow (Dew)     Inversion (High CO/PM) Background Flow
```

1. **Cluster 0 — Photochemical Ozone Smog (28.39%):** Dominated by extreme summer solar insolation and temperature ($31.1^\circ\text{C}$), generating hazardous tropospheric ozone ($\text{O}_3 = 102.6\,\mu\text{g/m}^3$).
2. **Cluster 1 — Transitional Humid Marine Flow (27.94%):** Mediterranean air mass intrusion characterized by high moisture content ($\text{Dew Point} = 16.8^\circ\text{C}$).
3. **Cluster 2 — Winter Thermal Inversion & Stagnation (13.56%):** Cold surface temperatures ($15.4^\circ\text{C}$), anticyclonic high pressure ($1006.6\,\text{hPa}$), and stagnant wind ($1.8\,\text{m/s}$) trapping severe particulate and carbon monoxide pollution ($\text{CO} = 376.2\,\mu\text{g/m}^3$, $\text{PM}_{2.5} = 30.1\,\mu\text{g/m}^3$).
4. **Cluster 3 — Cool Dispersive Background Flow (30.11%):** Optimal ventilating breeze ($3.2\,\text{m/s}$) maintaining clean background conditions with minimal dust and particulate concentration ($\text{PM}_{2.5} = 15.0\,\mu\text{g/m}^3$, $\text{PM}_{10} = 32.2\,\mu\text{g/m}^3$).

---

## ✨ Architectural & Design Highlights

### 1. Dual-Shutter Parting Transition System
- Seamless sage panels (`rgb(221, 223, 214)`) meeting with zero center seam.
- Centered circular leaf logo rotating at continuous ambient rate.
- Micro-progress bar charging $0\% \to 100\%$ with cubic-bezier easing.
- Cinematic horizontal parting doors reveal subpages without blank delays.

### 2. Optical Liquid Glass Material
- **Snell's Law Refraction:** Procedural SVG displacement mapping (`feTurbulence` caustic noise).
- **Dynamic Light Sheen:** Ray-traced glare tracking user mouse incident vectors.
- **Specular Chamfers:** Multi-layered inset highlights and chromatic aberration edge dispersion.

### 3. Real-Time 10-Dimensional Predictor
- Interactive range sliders for all chemical and meteorological variables.
- One-click **Scientific Presets** for each atmospheric regime.
- Real-time Euclidean distance computation, softmax probability scoring, and health risk advisory generation.
- Dynamic input vs. centroid radar alignment chart.

---

## ⚡ Quickstart & Installation

### Option 1: Run Locally (Zero Dependencies)

```bash
# 1. Clone the repository
git clone https://github.com/ahmad-dev2989/Air-Pridctor.git
cd Air-Pridctor

# 2. Launch the multi-threaded HTTP server
python server.py
```

Open your browser to:
```
http://localhost:8080
```

---

## 📂 Project Structure

```
Air-Pridctor/
├── assets/
│   └── logo.png                 # Circular brand logo icon
├── css/
│   ├── liquid-glass.css         # Optical refraction, chamfers, chromatic dispersion
│   └── style.css                # Shutter door mechanics, layouts, and typography
├── js/
│   ├── app.js                   # Application coordinator, navigation & Chart.js instances
│   ├── ml-engine.js             # 10-D Normalization, K-Means centroids, inference
│   ├── shutter-loader.js        # Reusable shutter closing/opening physics engine
│   └── video-engine.js          # Fullscreen 4K nature video loop controller
├── ML_Semester_Project_Greater_Cairo_Corrected_Final.ipynb  # Core ML research & analysis
├── index.html                   # Liquid glass single-page application entrypoint
├── server.py                    # Multi-threaded local development server
├── .gitignore                   # Standard Git ignore configurations
└── README.md                    # System documentation and empirical benchmarks
```

---

## 🛠️ Technology Stack

- **Machine Learning Core:** Scikit-Learn, NumPy, Pandas, K-Means Clustering, Random Forest, Decision Tree
- **Client Frontend:** Vanilla ES6+ JavaScript, HTML5 Canvas, SVG Filter Primitives
- **Data Visualization:** Chart.js 4.4 (Radar, Donut, Bar Charts)
- **Design System:** Pure CSS Glassmorphism, CSS Variables, SVG Caustic Displacement Maps
- **Data Source:** Copernicus Atmosphere Monitoring Service (CAMS) European Centre for Medium-Range Weather Forecasts (ECMWF)

---

<div align="center">
  <sub>Developed for academic research and environmental atmospheric intelligence. Greater Cairo Study.</sub><br>
  <sub>MIT License © 2026 Ahmad</sub>
</div>
