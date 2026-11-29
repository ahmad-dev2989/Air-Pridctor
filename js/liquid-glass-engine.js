/**
 * PHYSICAL LIQUID GLASS REFRACTION & SPECULAR ENGINE
 * Implements the exact techniques from: https://kube.io/blog/liquid-glass-css-svg/
 * 
 * Core Principles:
 * 1. Snell's Law of Refraction: n1 * sin(theta1) = n2 * sin(theta2)
 *    - Ambient medium: Air (n1 = 1.0)
 *    - Glass medium: Crown Glass (n2 = 1.5)
 * 2. Convex Squircle Surface Function (Apple's Liquid Glass profile):
 *    - y = (1 - (1 - u)^4)^(1/4)
 *    - C2-smooth transition into the interior with zero harsh seams or shelf lines
 * 3. Exact Analytic Pill & Squircle Distance Fields:
 *    - Left & Right semicircular caps have radial normals pointing toward cap centers
 *    - Continuous vector field across the boundary with zero directional jumps
 * 4. Coordinated Filter Coordinate Space:
 *    - Filter bounds x="0%" y="0%" width="100%" height="100%" match feImage boundaries identically
 */

class LiquidGlassEngine {
  constructor() {
    this.n1 = 1.0; // Air refractive index
    this.n2 = 1.5; // Glass refractive index
    this.lutResolution = 256;
    this.specularLightAngle = -60 * (Math.PI / 180); // -60 degrees (top-left incident light)

    this.configs = {
      capsule: {
        id: 'liquid-glass-capsule-filter',
        width: 460,
        height: 52,
        radius: 26,
        bezel: 18,
        thickness: 20,
        isCapsule: true,
        saturate: 5,
        specularSlope: 0.45
      },
      button: {
        id: 'liquid-glass-button-filter',
        width: 240,
        height: 54,
        radius: 27,
        bezel: 18,
        thickness: 20,
        isCapsule: true,
        saturate: 5,
        specularSlope: 0.5
      },
      card: {
        id: 'liquid-glass-card-filter',
        width: 540,
        height: 380,
        radius: 24,
        bezel: 20,
        thickness: 22,
        isCapsule: false,
        saturate: 4,
        specularSlope: 0.35
      }
    };

    this.init();
  }

  init() {
    this.buildAllFilters();
  }

  /**
   * Evaluates the Squircle height function: y = (1 - (1 - u)^4)^(1/4)
   * u ranges from 0 (outer edge) to 1 (flat interior)
   */
  squircleHeight(u) {
    const clamped = Math.max(0, Math.min(1, u));
    return Math.pow(1.0 - Math.pow(1.0 - clamped, 4), 0.25);
  }

  /**
   * Evaluates the continuous derivative dy/du
   */
  squircleDeriv(u) {
    if (u >= 1.0) return 0.0;
    const clamped = Math.max(0.0001, Math.min(0.9999, u));
    const denom = Math.pow(1.0 - Math.pow(1.0 - clamped, 4), 0.75);
    if (denom < 1e-6) return 25.0;
    return Math.min(25.0, Math.pow(1.0 - clamped, 3) / denom);
  }

  /**
   * Pre-calculates the 256-sample Snell's law displacement lookup table
   */
  computeSnellLUT(thickness, bezel) {
    const table = new Float32Array(this.lutResolution);

    for (let i = 0; i < this.lutResolution; i++) {
      const u = i / (this.lutResolution - 1);
      const deriv = this.squircleDeriv(u);

      // Angle of incidence theta1 from the surface normal
      const theta1 = Math.atan(deriv * (thickness / bezel));

      // Snell's Law: sin(theta2) = (n1 / n2) * sin(theta1)
      const sinTheta2 = (this.n1 / this.n2) * Math.sin(theta1);
      const clampedSin = Math.min(0.9999, Math.max(-0.9999, sinTheta2));
      const theta2 = Math.asin(clampedSin);

      // Deflection angle delta = theta1 - theta2
      const deflection = theta1 - theta2;

      // Lateral ray displacement in pixels
      table[i] = thickness * Math.tan(deflection);
    }

    let maxDisp = 0;
    for (let i = 0; i < this.lutResolution; i++) {
      if (table[i] > maxDisp) maxDisp = table[i];
    }
    if (maxDisp < 1e-4) maxDisp = 1.0;

    return { table, maxDisp };
  }

  /**
   * Exact Signed Distance Field & Continuous Normals for Capsules and Rounded Rectangles
   */
  getEdgeDistAndNormal(x, y, w, h, r, isCapsule) {
    if (isCapsule || r >= (h / 2) - 1) {
      // True Pill / Capsule SDF
      const cy = (h - 1) / 2.0;
      const cx1 = cy;
      const cx2 = (w - 1) - cy;
      const R_geom = cy;

      let distEdge, nxOut, nyOut;

      if (x < cx1) {
        // Left Semicircular Cap
        const dx = x - cx1;
        const dy = y - cy;
        const distC = Math.hypot(dx, dy);
        distEdge = R_geom - distC;
        nxOut = distC > 1e-5 ? dx / distC : 0;
        nyOut = distC > 1e-5 ? dy / distC : 0;
      } else if (x > cx2) {
        // Right Semicircular Cap
        const dx = x - cx2;
        const dy = y - cy;
        const distC = Math.hypot(dx, dy);
        distEdge = R_geom - distC;
        nxOut = distC > 1e-5 ? dx / distC : 0;
        nyOut = distC > 1e-5 ? dy / distC : 0;
      } else {
        // Middle Straight Section
        if (y < cy) {
          distEdge = y;
          nxOut = 0;
          nyOut = -1;
        } else {
          distEdge = (h - 1) - y;
          nxOut = 0;
          nyOut = 1;
        }
      }

      return {
        dist: distEdge,
        nxOut: nxOut,
        nyOut: nyOut,
        nxIn: -nxOut,
        nyIn: -nyOut
      };
    } else {
      // Exact Inigo Quilez Rounded Rectangle SDF
      const cx = (w - 1) / 2.0;
      const cy = (h - 1) / 2.0;
      const dx = Math.abs(x - cx) - (cx - r);
      const dy = Math.abs(y - cy) - (cy - r);
      const signX = x >= cx ? 1.0 : -1.0;
      const signY = y >= cy ? 1.0 : -1.0;

      let distEdge, nxOut, nyOut;

      if (dx > 0 && dy > 0) {
        const distCorner = Math.hypot(dx, dy);
        distEdge = r - distCorner;
        nxOut = (dx / distCorner) * signX;
        nyOut = (dy / distCorner) * signY;
      } else if (dx > dy) {
        distEdge = r - dx;
        nxOut = signX;
        nyOut = 0.0;
      } else {
        distEdge = r - dy;
        nxOut = 0.0;
        nyOut = signY;
      }

      return {
        dist: distEdge,
        nxOut: nxOut,
        nyOut: nyOut,
        nxIn: -nxOut,
        nyIn: -nyOut
      };
    }
  }

  /**
   * Generates the 2D Displacement Map and Specular Map images via HTML5 Canvas
   */
  generateGlassMaps(config) {
    const { width: W, height: H, radius: R, bezel: B, thickness: T, isCapsule } = config;
    const { table, maxDisp } = this.computeSnellLUT(T, B);

    // Canvas 1: Displacement Map
    const dispCanvas = document.createElement('canvas');
    dispCanvas.width = W;
    dispCanvas.height = H;
    const dispCtx = dispCanvas.getContext('2d');
    const dispImgData = dispCtx.createImageData(W, H);
    const dispData = dispImgData.data;

    // Canvas 2: Specular Map
    const specCanvas = document.createElement('canvas');
    specCanvas.width = W;
    specCanvas.height = H;
    const specCtx = specCanvas.getContext('2d');
    const specImgData = specCtx.createImageData(W, H);
    const specData = specImgData.data;

    const lightX = Math.cos(this.specularLightAngle);
    const lightY = Math.sin(this.specularLightAngle);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = (y * W + x) * 4;
        const info = this.getEdgeDistAndNormal(x, y, W, H, R, isCapsule);
        const clampedDist = Math.max(0.0, info.dist);

        if (clampedDist >= B) {
          // Flat interior: zero displacement (neutral 128)
          dispData[idx]     = 128;
          dispData[idx + 1] = 128;
          dispData[idx + 2] = 128;
          dispData[idx + 3] = 255;

          // Zero specular highlight in center
          specData[idx]     = 255;
          specData[idx + 1] = 255;
          specData[idx + 2] = 255;
          specData[idx + 3] = 0;
        } else {
          // Curved bezel zone: compute Snell refraction displacement
          const u = clampedDist / B;
          const lutIdx = Math.min(this.lutResolution - 1, Math.floor(u * (this.lutResolution - 1)));
          const normMagnitude = table[lutIdx] / maxDisp;

          // Vector pointing inward along normal
          const vx = info.nxIn * normMagnitude;
          const vy = info.nyIn * normMagnitude;

          // Remap [-1, 1] to [0, 255] with 128 as neutral origin
          const redByte   = Math.round(128 + vx * 127);
          const greenByte = Math.round(128 + vy * 127);

          dispData[idx]     = Math.max(0, Math.min(255, redByte));
          dispData[idx + 1] = Math.max(0, Math.min(255, greenByte));
          dispData[idx + 2] = 128;
          dispData[idx + 3] = 255;

          // Specular rim light calculation
          const dot = Math.max(0, info.nxOut * lightX + info.nyOut * lightY);
          const falloff = Math.pow(1.0 - u, 2.5);
          let specAlpha = Math.round(dot * falloff * 255);
          if (info.dist < 0) specAlpha = 0;

          specData[idx]     = 255;
          specData[idx + 1] = 255;
          specData[idx + 2] = 255;
          specData[idx + 3] = Math.max(0, Math.min(255, specAlpha));
        }
      }
    }

    dispCtx.putImageData(dispImgData, 0, 0);
    specCtx.putImageData(specImgData, 0, 0);

    return {
      dispUrl: dispCanvas.toDataURL('image/png'),
      specUrl: specCanvas.toDataURL('image/png'),
      maxDisp: maxDisp
    };
  }

  /**
   * Constructs the full multi-layer SVG filter pipeline for a given component
   */
  createFilterXML(config) {
    const maps = this.generateGlassMaps(config);
    const { id, saturate, specularSlope } = config;

    return `
      <filter id="${id}" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
        <!-- 1. Soft Pre-blur to prevent digital pixelation artifacts -->
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.4" result="blurred_source" />

        <!-- 2. Snell's Law Displacement Map (Physical Bending) -->
        <feImage href="${maps.dispUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="displacement_map" />
        <feDisplacementMap in="blurred_source" in2="displacement_map" scale="${maps.maxDisp.toFixed(2)}"
                           xChannelSelector="R" yChannelSelector="G" result="displaced" />

        <!-- 3. Optical Saturation Boost (Chromatic amplification through glass) -->
        <feColorMatrix in="displaced" type="saturate" values="${saturate}" result="displaced_saturated" />

        <!-- 4. Mask Saturated Light to the Specular Highlight Bezel -->
        <feImage href="${maps.specUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="specular_layer" />
        <feComposite in="displaced_saturated" in2="specular_layer" operator="in" result="specular_saturated" />

        <!-- 5. Attenuate Specular Highlight Opacity for Subtlety -->
        <feComponentTransfer in="specular_layer" result="specular_faded">
          <feFuncA type="linear" slope="${specularSlope}" />
        </feComponentTransfer>

        <!-- 6. Blend Saturated Specular Rim with Displaced Background -->
        <feBlend in="specular_saturated" in2="displaced" mode="normal" result="withSaturation" />

        <!-- 7. Blend Final Specular Bloom Highlight on Top -->
        <feBlend in="specular_faded" in2="withSaturation" mode="normal" />
      </filter>
    `;
  }

  /**
   * Generates or updates all filters in the existing SVG defs
   */
  buildAllFilters() {
    let container = document.getElementById('liquid-glass-optical-filters');
    if (container) {
      // SVG filters are already baked directly into index.html for zero-FOUC instant rendering!
      return;
    }

    // Fallback if not already present
    container = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    container.id = 'liquid-glass-optical-filters';
    container.style.position = 'absolute';
    container.style.width = '0';
    container.style.height = '0';
    container.style.pointerEvents = 'none';
    container.setAttribute('aria-hidden', 'true');

    const capsuleXML = this.createFilterXML(this.configs.capsule);
    const buttonXML = this.createFilterXML(this.configs.button);
    const cardXML = this.createFilterXML(this.configs.card);

    container.innerHTML = `
      <defs>
        ${capsuleXML}
        ${buttonXML}
        ${cardXML}
      </defs>
    `;
    document.body.appendChild(container);
  }
}

// Instantiate globally
if (typeof window !== 'undefined') {
  window.liquidGlassEngine = new LiquidGlassEngine();
}
