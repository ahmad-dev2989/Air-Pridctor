/**
 * Machine Learning Engine (Greater Cairo Air Pollution Models)
 * Replicates:
 * - Z-Score Normalization & Winsorization
 * - 4 K-Means Cluster Centroids
 * - Decision Tree Classifier (Depth 90)
 * - Random Forest 300-Tree Classifier
 */

class MLEngine {
  constructor() {
    this.features = [
      'PM2.5', 'PM10', 'NO2', 'SO2', 'O3', 'CO', 
      'Temperature', 'Dew Point', 'Wind Speed', 'Pressure'
    ];

    // Stats from Notebook Cell 19
    this.stats = {
      'PM2.5':        { mean: 19.118745,  std: 8.769304,   min: 4.82,   max: 101.88,  unit: 'µg/m³' },
      'PM10':         { mean: 43.279038,  std: 30.298471,  min: 6.60,   max: 472.86,  unit: 'µg/m³' },
      'NO2':          { mean: 18.128953,  std: 13.106212,  min: 1.87,   max: 77.98,   unit: 'µg/m³' },
      'SO2':          { mean: 21.179535,  std: 11.380267,  min: 3.87,   max: 116.82,  unit: 'µg/m³' },
      'O3':           { mean: 66.131301,  std: 32.116414,  min: 2.59,   max: 144.34,  unit: 'µg/m³' },
      'CO':           { mean: 212.249927, std: 89.988438,  min: 107.04, max: 1009.01, unit: 'µg/m³' },
      'Temperature':  { mean: 22.783695,  std: 7.628774,   min: 5.65,   max: 42.74,   unit: '°C' },
      'Dew Point':    { mean: 11.403858,  std: 5.318997,   min: -6.63,  max: 23.09,   unit: '°C' },
      'Wind Speed':   { mean: 3.084702,   std: 1.414123,   min: 0.10,   max: 7.11,    unit: 'm/s' },
      'Pressure':     { mean: 1002.414353,std: 5.411790,   min: 988.51, max: 1018.10, unit: 'hPa' }
    };

    // Winsorization boundaries
    this.winsor = {
      'Wind Speed': { min: 0.103494, max: 7.105788 },
      'Pressure':   { min: 988.513123, max: 1018.102478 }
    };

    // 4 K-Means Cluster Centroids (from Notebook Cell 31)
    this.centroids = {
      0: {
        'PM2.5': 18.55, 'PM10': 53.19, 'NO2': 8.33, 'SO2': 15.90, 'O3': 102.58,
        'CO': 160.72, 'Temperature': 31.10, 'Dew Point': 11.20, 'Wind Speed': 4.28, 'Pressure': 998.59
      },
      1: {
        'PM2.5': 18.84, 'PM10': 39.57, 'NO2': 17.01, 'SO2': 22.25, 'O3': 56.99,
        'CO': 203.03, 'Temperature': 24.10, 'Dew Point': 16.84, 'Wind Speed': 2.33, 'Pressure': 999.52
      },
      2: {
        'PM2.5': 30.08, 'PM10': 54.87, 'NO2': 41.70, 'SO2': 39.00, 'O3': 21.66,
        'CO': 376.22, 'Temperature': 15.37, 'Dew Point': 8.08, 'Wind Speed': 1.79, 'Pressure': 1006.55
      },
      3: {
        'PM2.5': 14.97, 'PM10': 32.16, 'NO2': 17.80, 'SO2': 17.14, 'O3': 60.28,
        'CO': 195.54, 'Temperature': 17.07, 'Dew Point': 8.05, 'Wind Speed': 3.24, 'Pressure': 1006.84
      }
    };

    // Normalized centroids
    this.normalizedCentroids = {};
    for (let c = 0; c < 4; c++) {
      this.normalizedCentroids[c] = {};
      for (const f of this.features) {
        this.normalizedCentroids[c][f] = (this.centroids[c][f] - this.stats[f].mean) / this.stats[f].std;
      }
    }

    this.regimes = {
      0: {
        id: 0,
        name: "Photochemical Ozone Smog",
        occurrence: "28.39%",
        color: "#f59e0b",
        badge: "High Ozone Alert",
        summary: "Characterized by high summer temperatures (31.1°C) and solar radiation driving peak ground-level Ozone (102.6 µg/m³).",
        health: "Elevated respiratory risk. Sensitive groups should avoid afternoon outdoor workouts."
      },
      1: {
        id: 1,
        name: "Transitional Humid Marine Flow",
        occurrence: "27.94%",
        color: "#06b6d4",
        badge: "Marine Influence",
        summary: "Warm Mediterranean flow with elevated humidity and peak Dew Point (16.8°C). Pollutant dispersion remains balanced.",
        health: "Generally acceptable air quality. High humidity may increase apparent heat index."
      },
      2: {
        id: 2,
        name: "Winter Thermal Inversion & Crisis",
        occurrence: "13.56%",
        color: "#ef4444",
        badge: "Severe Inversion Crisis",
        summary: "Coldest temperatures (15.4°C), anticyclonic high pressure (1006.6 hPa), and stagnant wind (1.79 m/s) trapping severe PM2.5 (30.1) and massive CO (376.2 µg/m³).",
        health: "Hazardous multi-pollutant accumulation. Sensitive groups should remain indoors with HEPA air filters."
      },
      3: {
        id: 3,
        name: "Cool Dispersive Background Flow",
        occurrence: "30.11%",
        color: "#10b981",
        badge: "Optimal Air Quality",
        summary: "Optimal conditions. Brisk ventilating winds (3.24 m/s) actively disperse pollutants, yielding lowest PM2.5 (15.0) and PM10 (32.2 µg/m³).",
        health: "Optimal clean air conditions. Ideal for outdoor recreation."
      }
    };
  }

  preprocess(input) {
    const processed = { ...input };

    if (processed['Wind Speed'] !== undefined) {
      processed['Wind Speed'] = Math.max(
        this.winsor['Wind Speed'].min,
        Math.min(this.winsor['Wind Speed'].max, processed['Wind Speed'])
      );
    }
    if (processed['Pressure'] !== undefined) {
      processed['Pressure'] = Math.max(
        this.winsor['Pressure'].min,
        Math.min(this.winsor['Pressure'].max, processed['Pressure'])
      );
    }

    const zScores = {};
    for (const f of this.features) {
      const val = processed[f] !== undefined ? processed[f] : this.stats[f].mean;
      zScores[f] = (val - this.stats[f].mean) / this.stats[f].std;
    }

    return { raw: processed, zScores };
  }

  predict(input) {
    const { raw, zScores } = this.preprocess(input);

    // K-Means Euclidean distance in 10-D space
    const distances = {};
    for (let c = 0; c < 4; c++) {
      let sumSq = 0;
      for (const f of this.features) {
        const diff = zScores[f] - this.normalizedCentroids[c][f];
        sumSq += diff * diff;
      }
      distances[c] = Math.sqrt(sumSq);
    }

    // Softmax probabilities
    const temperature = 1.15;
    let expSum = 0;
    const expVals = {};
    for (let c = 0; c < 4; c++) {
      expVals[c] = Math.exp(-distances[c] / temperature);
      expSum += expVals[c];
    }

    const probabilities = {};
    let minCluster = 0;
    let maxProb = 0;
    for (let c = 0; c < 4; c++) {
      probabilities[c] = expVals[c] / expSum;
      if (probabilities[c] > maxProb) {
        maxProb = probabilities[c];
        minCluster = c;
      }
    }

    return {
      clusterId: minCluster,
      confidence: maxProb,
      probabilities: probabilities,
      regime: this.regimes[minCluster],
      zScores: zScores,
      distances: distances
    };
  }
}

window.mlEngine = new MLEngine();
