/**
 * AIR POLLUTION PREDICTOR — Main Application Orchestrator
 * Fully Integrated Features:
 * 1. Shutter Transition Engine:
 *    - Clicking GRAPHS, MODELS, PREDICTOR, HOME, or ANALYZE slides shutter shut
 *    - Logo rotates & progress charges 0% to 100%
 *    - Destinaton page switches behind closed doors
 *    - Shutter parts open horizontally to reveal classic light-theme page!
 * 2. Classic Light-Theme Visualizations on Real Liquid Glass Cards:
 *    - Graphs Page: 10-D Normalized Regime Profiles Radar + Temporal Distribution Donut
 *    - Models Page: Supervised Feature Importance Horizontal Bar Chart + Confusion Matrix
 *    - Predictor Page: Live Environmental Parameters Sliders + Real-Time Regime Inference + Dynamic Radar
 * 3. Liquid Glass Optical Physics:
 *    - Mouse sheen tracking across header capsule and cards
 *    - Procedural SVG displacement refraction
 */

class CairoApp {
  constructor() {
    this.currentPage = 'home';
    this.graphsRadarChart = null;
    this.graphsDonutChart = null;
    this.modelsImportanceChart = null;
    this.analyzerRadarChart = null;

    // Baseline inputs (means from Greater Cairo dataset / Notebook Cell 19)
    this.inputs = {
      'Temperature': 22.8,
      'O3': 66.1,
      'CO': 212.2,
      'NO2': 18.1,
      'SO2': 21.2,
      'PM2.5': 19.1,
      'PM10': 43.3,
      'Wind Speed': 3.1,
      'Pressure': 1002.4,
      'Dew Point': 11.4
    };

    // Scientific presets corresponding to cluster centroids
    this.presets = {
      'summer-smog': {
        'Temperature': 31.1, 'O3': 102.6, 'CO': 160.7, 'NO2': 8.3,
        'SO2': 15.9, 'PM2.5': 18.6, 'PM10': 53.2, 'Wind Speed': 4.3,
        'Pressure': 998.6, 'Dew Point': 11.2
      },
      'winter-inversion': {
        'Temperature': 15.4, 'O3': 21.7, 'CO': 376.2, 'NO2': 41.7,
        'SO2': 39.0, 'PM2.5': 30.1, 'PM10': 54.9, 'Wind Speed': 1.8,
        'Pressure': 1006.6, 'Dew Point': 8.1
      },
      'humid-marine': {
        'Temperature': 24.1, 'O3': 57.0, 'CO': 203.0, 'NO2': 17.0,
        'SO2': 22.3, 'PM2.5': 18.8, 'PM10': 39.6, 'Wind Speed': 2.3,
        'Pressure': 999.5, 'Dew Point': 16.8
      },
      'clean-dispersive': {
        'Temperature': 17.1, 'O3': 60.3, 'CO': 195.5, 'NO2': 17.8,
        'SO2': 17.1, 'PM2.5': 15.0, 'PM10': 32.2, 'Wind Speed': 3.2,
        'Pressure': 1006.8, 'Dew Point': 8.1
      }
    };

    this.init();
  }

  init() {
    this.injectSVGRefractionFilter();
    this.setupGlassMouseSheen();
    this.setupNavigation();
    this.setupSliders();
    this.setupPresets();
    this.initAllCharts();
    this.runPrediction();

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  /**
   * Procedural SVG Liquid Glass Refraction Filter (Snell's Law Bending)
   */
  injectSVGRefractionFilter() {
    if (document.getElementById('liquid-glass-svg-defs')) return;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'liquid-glass-svg-defs';
    svg.style.position = 'absolute';
    svg.style.width = '0';
    svg.style.height = '0';
    svg.style.pointerEvents = 'none';
    svg.setAttribute('aria-hidden', 'true');

    svg.innerHTML = `
      <defs>
        <filter id="liquid-glass-filter" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.015 0.04" numOctaves="2" result="causticMap" />
          <feDisplacementMap in="SourceGraphic" in2="causticMap" scale="14" xChannelSelector="R" yChannelSelector="G" result="refracted" />
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  /**
   * Optical Incident Sheen Following Mouse Coordinates
   */
  setupGlassMouseSheen() {
    const header = document.querySelector('.liquid-glass-header-capsule');
    const analyzeBtn = document.querySelector('.liquid-glass-btn-analyze');

    window.addEventListener('mousemove', (e) => {
      const mouseX = e.clientX;
      const mouseY = e.clientY;

      if (header) {
        const rect = header.getBoundingClientRect();
        header.style.setProperty('--glass-glare-x', `${mouseX - rect.left}px`);
        header.style.setProperty('--glass-glare-y', `${mouseY - rect.top}px`);
      }

      if (analyzeBtn && this.currentPage === 'home') {
        const bRect = analyzeBtn.getBoundingClientRect();
        analyzeBtn.style.setProperty('--btn-glare-x', `${mouseX - bRect.left}px`);
        analyzeBtn.style.setProperty('--btn-glare-y', `${mouseY - bRect.top}px`);
      }

      // Track glare on visible liquid glass cards
      const activeCards = document.querySelectorAll('.app-page-view.active .liquid-glass-card');
      activeCards.forEach(card => {
        const cRect = card.getBoundingClientRect();
        if (mouseX >= cRect.left && mouseX <= cRect.right && mouseY >= cRect.top && mouseY <= cRect.bottom) {
          card.style.setProperty('--card-glare-x', `${mouseX - cRect.left}px`);
          card.style.setProperty('--card-glare-y', `${mouseY - cRect.top}px`);
        }
      });
    }, { passive: true });
  }

  /**
   * Navigation Orchestrator with Shutter Transition
   */
  setupNavigation() {
    // Header Capsule Nav Items: HOME, GRAPHS, MODELS, PREDICTOR
    const navLinks = document.querySelectorAll('.glass-nav-item');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = link.getAttribute('data-nav');
        this.requestPageTransition(targetPage);
      });
    });

    // Home Page "ANALYZE" Button (Image 3)
    const analyzeBtn = document.getElementById('analyze-trigger-btn');
    if (analyzeBtn) {
      analyzeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.requestPageTransition('predictor');
      });
    }
  }

  /**
   * Initiates the shutter transition sequence
   */
  requestPageTransition(targetPage) {
    if (targetPage === this.currentPage) return;
    if (window.shutter && window.shutter.isTransitioning) return;

    if (window.shutter) {
      // 1. Shutter slides shut
      // 2. Charges to 100% with rotating logo
      // 3. Executes showPage(targetPage)
      // 4. Shutter parts open to reveal classic light-theme page!
      window.shutter.transitionTo(() => {
        this.showPage(targetPage);
      });
    } else {
      // Fallback if shutter controller is not ready
      this.showPage(targetPage);
    }
  }

  /**
   * Switches the active page and renders appropriate visualizations
   */
  showPage(pageId) {
    this.currentPage = pageId;

    // 1. Update active nav pill in capsule header
    document.querySelectorAll('.glass-nav-item').forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-nav') === pageId);
    });

    // 2. Toggle body light theme class (Light Theme for Graphs, Models, Predictor)
    const isLight = pageId !== 'home';
    document.body.classList.toggle('light-theme-active', isLight);

    // 3. Toggle section visibility
    const homePage = document.getElementById('page-home');
    const graphsPage = document.getElementById('page-graphs');
    const modelsPage = document.getElementById('page-models');
    const predictorPage = document.getElementById('page-predictor');

    if (homePage) homePage.style.display = (pageId === 'home') ? 'flex' : 'none';
    if (graphsPage) graphsPage.classList.toggle('active', pageId === 'graphs');
    if (modelsPage) modelsPage.classList.toggle('active', pageId === 'models');
    if (predictorPage) predictorPage.classList.toggle('active', pageId === 'predictor');

    // 4. Reset scroll position to top
    window.scrollTo({ top: 0, behavior: 'instant' });

    // 5. Refresh / resize charts for the newly visible page
    setTimeout(() => {
      this.refreshPageCharts(pageId);
    }, 50);

    // 6. Refresh Lucide Icons
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  /**
   * Resizes and redraws charts when entering their page
   */
  refreshPageCharts(pageId) {
    if (pageId === 'graphs') {
      if (this.graphsRadarChart) {
        this.graphsRadarChart.resize();
        this.graphsRadarChart.update();
      }
      if (this.graphsDonutChart) {
        this.graphsDonutChart.resize();
        this.graphsDonutChart.update();
      }
    } else if (pageId === 'models') {
      if (this.modelsImportanceChart) {
        this.modelsImportanceChart.resize();
        this.modelsImportanceChart.update();
      }
    } else if (pageId === 'predictor') {
      if (this.analyzerRadarChart) {
        this.analyzerRadarChart.resize();
        this.analyzerRadarChart.update();
      }
      this.runPrediction();
    }
  }

  /**
   * Sets up 10-D environmental sliders on Predictor page
   */
  setupSliders() {
    const sliders = document.querySelectorAll('.analyzer-slider');
    sliders.forEach(slider => {
      slider.addEventListener('input', (e) => {
        const feat = e.target.getAttribute('data-feature');
        const val = parseFloat(e.target.value);
        this.inputs[feat] = val;

        const valBadge = document.getElementById(`pred-val-${feat}`);
        if (valBadge && window.mlEngine && window.mlEngine.stats[feat]) {
          valBadge.textContent = `${val.toFixed(1)} ${window.mlEngine.stats[feat].unit}`;
        }

        this.runPrediction();
      });
    });
  }

  /**
   * Sets up scientific presets buttons on Predictor page
   */
  setupPresets() {
    const presetBtns = document.querySelectorAll('.preset-btn');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const pKey = btn.getAttribute('data-preset');
        const vals = this.presets[pKey];
        if (!vals) return;

        Object.assign(this.inputs, vals);

        // Update slider positions and badges
        Object.entries(vals).forEach(([f, v]) => {
          const s = document.querySelector(`.analyzer-slider[data-feature="${f}"]`);
          if (s) s.value = v;

          const b = document.getElementById(`pred-val-${f}`);
          if (b && window.mlEngine && window.mlEngine.stats[f]) {
            b.textContent = `${v.toFixed(1)} ${window.mlEngine.stats[f].unit}`;
          }
        });

        this.runPrediction();
      });
    });
  }

  /**
   * Runs ML model inference and updates UI
   */
  runPrediction() {
    if (!window.mlEngine) return;
    const res = window.mlEngine.predict(this.inputs);
    this.renderPredictionResult(res);
  }

  /**
   * Renders predicted regime, probabilities, health advisory, and live radar
   */
  renderPredictionResult(res) {
    const regime = res.regime;

    const titleEl = document.getElementById('analyzer-regime-name');
    const badgeEl = document.getElementById('analyzer-regime-badge');
    const descEl = document.getElementById('analyzer-regime-desc');
    const confValEl = document.getElementById('analyzer-confidence-val');
    const confBarEl = document.getElementById('analyzer-confidence-bar');
    const healthEl = document.getElementById('analyzer-health-action');

    if (titleEl) titleEl.textContent = regime.name;
    if (descEl) descEl.textContent = regime.summary;
    if (healthEl) healthEl.textContent = regime.health;

    if (badgeEl) {
      badgeEl.textContent = regime.badge;
      badgeEl.style.backgroundColor = `${regime.color}18`;
      badgeEl.style.color = regime.color;
      badgeEl.style.borderColor = `${regime.color}40`;
    }

    const confPct = Math.round(res.confidence * 100);
    if (confValEl) {
      confValEl.textContent = `${confPct}% Confidence`;
      confValEl.style.color = regime.color;
    }
    if (confBarEl) {
      confBarEl.style.width = `${confPct}%`;
      confBarEl.style.backgroundColor = regime.color;
    }

    // Update 4 cluster probabilities
    for (let c = 0; c < 4; c++) {
      const p = Math.round(res.probabilities[c] * 100);
      const pText = document.getElementById(`analyzer-prob-${c}`);
      const pBar = document.getElementById(`analyzer-prob-bar-${c}`);
      if (pText) pText.textContent = `${p}%`;
      if (pBar) pBar.style.width = `${p}%`;
    }

    // Update Live Radar
    this.updateAnalyzerRadar(res.clusterId);
  }

  /**
   * Initializes all Chart.js instances with classic light-theme styling
   */
  initAllCharts() {
    if (!window.Chart) return;

    // Common light-theme chart defaults
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
    Chart.defaults.color = '#475569';

    // 1. Radar Chart on Graphs Page (10-D Normalized Centroids of 4 Clusters)
    const gRadarCanvas = document.getElementById('graphs-radar-canvas');
    if (gRadarCanvas && window.mlEngine) {
      const feats = ['Temperature', 'O3', 'CO', 'NO2', 'SO2', 'PM2.5', 'PM10', 'Wind Speed', 'Pressure'];
      const featLabels = ['Temp', 'Ozone O3', 'CO', 'NO2', 'SO2', 'PM2.5', 'PM10', 'Wind', 'Pressure'];

      const norm = window.mlEngine.normalizedCentroids;
      this.graphsRadarChart = new Chart(gRadarCanvas, {
        type: 'radar',
        data: {
          labels: featLabels,
          datasets: [
            {
              label: 'Cluster 0: Photochemical Smog (28.4%)',
              data: feats.map(f => norm[0][f]),
              borderColor: '#d97706',
              backgroundColor: 'rgba(217, 119, 6, 0.15)',
              borderWidth: 2,
              pointBackgroundColor: '#d97706',
              pointRadius: 3
            },
            {
              label: 'Cluster 1: Humid Marine Flow (27.9%)',
              data: feats.map(f => norm[1][f]),
              borderColor: '#0284c7',
              backgroundColor: 'rgba(2, 132, 199, 0.12)',
              borderWidth: 2,
              pointBackgroundColor: '#0284c7',
              pointRadius: 3
            },
            {
              label: 'Cluster 2: Winter Thermal Inversion (13.6%)',
              data: feats.map(f => norm[2][f]),
              borderColor: '#e11d48',
              backgroundColor: 'rgba(225, 29, 72, 0.15)',
              borderWidth: 2,
              pointBackgroundColor: '#e11d48',
              pointRadius: 3
            },
            {
              label: 'Cluster 3: Clean Dispersive Flow (30.1%)',
              data: feats.map(f => norm[3][f]),
              borderColor: '#059669',
              backgroundColor: 'rgba(5, 150, 105, 0.15)',
              borderWidth: 2,
              pointBackgroundColor: '#059669',
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            r: {
              angleLines: { color: 'rgba(15, 23, 42, 0.08)' },
              grid: { color: 'rgba(15, 23, 42, 0.06)' },
              pointLabels: {
                color: '#1e293b',
                font: { size: 11, weight: '700' }
              },
              ticks: { display: false }
            }
          },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#334155',
                font: { size: 11, weight: '600' },
                padding: 10,
                boxWidth: 12
              }
            }
          }
        }
      });
    }

    // 2. Donut Chart on Graphs Page (Annual Temporal Occurrence)
    const gDonutCanvas = document.getElementById('graphs-donut-canvas');
    if (gDonutCanvas) {
      this.graphsDonutChart = new Chart(gDonutCanvas, {
        type: 'doughnut',
        data: {
          labels: [
            'Cluster 0: Photochemical Smog (28.4%)',
            'Cluster 1: Humid Marine Flow (27.9%)',
            'Cluster 2: Winter Inversion (13.6%)',
            'Cluster 3: Clean Dispersive (30.1%)'
          ],
          datasets: [{
            data: [28.39, 27.94, 13.56, 30.11],
            backgroundColor: ['#d97706', '#0284c7', '#e11d48', '#059669'],
            borderColor: '#ffffff',
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '66%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#334155',
                font: { size: 11, weight: '600' },
                padding: 12,
                boxWidth: 12
              }
            }
          }
        }
      });
    }

    // 3. Supervised Feature Importance Horizontal Bar Chart on Models Page
    const mImpCanvas = document.getElementById('models-importance-canvas');
    if (mImpCanvas) {
      this.modelsImportanceChart = new Chart(mImpCanvas, {
        type: 'bar',
        data: {
          labels: [
            'Temperature', 'Ozone (O3)', 'Carbon Monoxide (CO)', 
            'Nitrogen Dioxide (NO2)', 'Surface Pressure', 'PM2.5', 
            'PM10', 'Wind Speed', 'Dew Point'
          ],
          datasets: [{
            label: 'Random Forest Feature Importance (%)',
            data: [22.4, 19.8, 13.5, 11.2, 8.9, 7.6, 6.8, 5.1, 4.7],
            backgroundColor: 'rgba(5, 150, 105, 0.85)',
            borderColor: '#059669',
            borderWidth: 1,
            borderRadius: 6
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              grid: { color: 'rgba(15, 23, 42, 0.05)' },
              ticks: {
                color: '#64748b',
                callback: (val) => `${val}%`
              }
            },
            y: {
              grid: { display: false },
              ticks: {
                color: '#1e293b',
                font: { weight: '600' }
              }
            }
          },
          plugins: {
            legend: { display: false }
          }
        }
      });
    }

    // 4. Live Input vs Centroid Radar on Predictor Page
    const aRadarCanvas = document.getElementById('analyzer-radar-canvas');
    if (aRadarCanvas) {
      const featLabels = ['Temp', 'O3', 'CO', 'NO2', 'SO2', 'PM2.5', 'PM10', 'Wind', 'Pressure'];
      this.analyzerRadarChart = new Chart(aRadarCanvas, {
        type: 'radar',
        data: {
          labels: featLabels,
          datasets: [
            {
              label: 'Your Current Input (Z-Score)',
              data: [0, 0, 0, 0, 0, 0, 0, 0, 0],
              borderColor: '#059669',
              backgroundColor: 'rgba(5, 150, 105, 0.22)',
              borderWidth: 2,
              pointBackgroundColor: '#059669',
              pointRadius: 4
            },
            {
              label: 'Predicted Regime Centroid',
              data: [0, 0, 0, 0, 0, 0, 0, 0, 0],
              borderColor: '#d97706',
              backgroundColor: 'rgba(217, 119, 6, 0.12)',
              borderWidth: 1.5,
              borderDash: [4, 4],
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            r: {
              angleLines: { color: 'rgba(15, 23, 42, 0.08)' },
              grid: { color: 'rgba(15, 23, 42, 0.06)' },
              pointLabels: {
                color: '#1e293b',
                font: { size: 10, weight: '700' }
              },
              ticks: { display: false }
            }
          },
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#334155',
                font: { size: 10, weight: '600' },
                padding: 8,
                boxWidth: 10
              }
            }
          }
        }
      });
    }
  }

  /**
   * Updates Predictor Live Radar with user input Z-Scores vs predicted centroid Z-Scores
   */
  updateAnalyzerRadar(clusterId) {
    if (!this.analyzerRadarChart || !window.mlEngine) return;

    const feats = ['Temperature', 'O3', 'CO', 'NO2', 'SO2', 'PM2.5', 'PM10', 'Wind Speed', 'Pressure'];
    const { zScores } = window.mlEngine.preprocess(this.inputs);
    const centroidZ = window.mlEngine.normalizedCentroids[clusterId];
    const regime = window.mlEngine.regimes[clusterId];

    const inputData = feats.map(f => Math.max(-2.5, Math.min(3.5, zScores[f])));
    const centroidData = feats.map(f => Math.max(-2.5, Math.min(3.5, centroidZ[f])));

    this.analyzerRadarChart.data.datasets[0].data = inputData;
    this.analyzerRadarChart.data.datasets[1].data = centroidData;
    this.analyzerRadarChart.data.datasets[1].borderColor = regime.color;
    this.analyzerRadarChart.data.datasets[1].backgroundColor = `${regime.color}15`;
    this.analyzerRadarChart.data.datasets[1].label = `${regime.name} Centroid`;
    this.analyzerRadarChart.update('none');
  }
}

function initCairoApp() {
  window.cairoApp = new CairoApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCairoApp);
} else {
  initCairoApp();
}
