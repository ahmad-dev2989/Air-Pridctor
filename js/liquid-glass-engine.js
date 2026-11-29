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
 *    - Yields ultra-smooth derivative transitions at the interior border with zero harsh seams
 * 3. 2-Channel RGBA Displacement Map Generation:
 *    - Red channel encodes normalized X displacement (0 -> -1, 128 -> 0, 255 -> +1)
 *    - Green channel encodes normalized Y displacement (0 -> -1, 128 -> 0, 255 -> +1)
 *    - Blue channel = 128 (neutral), Alpha = 255
 *    - Filter scale = maximumDisplacement (px)
 * 4. Specular Highlight Map Generation:
 *    - Light source vector phi = -60 deg (top-left incident illumination)
 *    - Dot product of surface normal and light direction with quadratic edge falloff (1 - u)^2
 * 5. Full SVG Filter Pipeline:
 *    - feGaussianBlur -> feDisplacementMap -> feColorMatrix (saturate) -> feComposite (in)
 *    - feComponentTransfer (slope attenuation) -> feBlend (specular saturation) -> feBlend (specular bloom)
 */

class LiquidGlassEngine {
  constructor() {
    this.n1 = 1.0; // Air refractive index
    this.n2 = 1.5; // Glass refractive index
    this.lutResolution = 128;
    this.specularLightAngle = -60 * (Math.PI / 180); // -60 degrees (top-left)

    this.configs = {
      capsule: {
        id: 'liquid-glass-capsule-filter',
        width: 460,
        height: 52,
        radius: 26,
        bezel: 22,
        thickness: 28,
        saturate: 5,
        specularSlope: 0.45
      },
      button: {
        id: 'liquid-glass-button-filter',
        width: 240,
        height: 54,
        radius: 27,
        bezel: 22,
        thickness: 28,
        saturate: 5.5,
        specularSlope: 0.5
      },
      card: {
        id: 'liquid-glass-card-filter',
        width: 540,
        height: 380,
        radius: 24,
        bezel: 26,
        thickness: 30,
        saturate: 4.5,
        specularSlope: 0.35
      }
    };

    this.init();
  }

  init() {
    // Generate filters and inject into document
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
   * Pre-calculates the 128-sample Snell's law displacement lookup table
   */
  computeSnellLUT(thickness, bezel) {
    const table = new Float32Array(this.lutResolution);
    const delta = 0.001;

    for (let i = 0; i < this.lutResolution; i++) {
      const u = i / (this.lutResolution - 1);
      const u1 = Math.max(0.0001, u - delta);
      const u2 = Math.min(0.9999, u + delta);

      const deriv = (this.squircleHeight(u2) - this.squircleHeight(u1)) / (u2 - u1);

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
   * Computes signed distance to edge and inward normal for a rounded rectangle / capsule
   */
  getEdgeDistAndNormal(x, y, w, h, r) {
    const cx = w / 2;
    const cy = h / 2;
    const dx = Math.abs(x - cx) - (cx - r);
    const dy = Math.abs(y - cy) - (cy - r);

    const signX = (x >= cx) ? 1 : -1;
    const signY = (y >= cy) ? 1 : -1;

    let dEdge, nxOut, nyOut;

    if (dx > 0 && dy > 0) {
      // Point is in one of the 4 rounded corner sectors
      const distFromCorner = Math.sqrt(dx * dx + dy * dy);
      dEdge = r - distFromCorner;
      nxOut = (dx / (distFromCorner || 1)) * signX;
      nyOut = (dy / (distFromCorner || 1)) * signY;
    } else {
      // Point is in a straight edge segment
      const dLeft = x;
      const dRight = w - x;
      const dTop = y;
      const dBottom = h - y;
      dEdge = Math.min(dLeft, dRight, dTop, dBottom);

      if (dEdge === dLeft) {
        nxOut = -1; nyOut = 0;
      } else if (dEdge === dRight) {
        nxOut = 1; nyOut = 0;
      } else if (dEdge === dTop) {
        nxOut = 0; nyOut = -1;
      } else {
        nxOut = 0; nyOut = 1;
      }
    }

    // Inward normal is the negative of the outward normal
    return {
      dist: Math.max(0, dEdge),
      nxIn: -nxOut,
      nyIn: -nyOut,
      nxOut: nxOut,
      nyOut: nyOut
    };
  }

  /**
   * Generates the 2D Displacement Map and Specular Map images via HTML5 Canvas
   */
  generateGlassMaps(config) {
    const { width: W, height: H, radius: R, bezel: B, thickness: T } = config;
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
        const info = this.getEdgeDistAndNormal(x, y, W, H, R);

        if (info.dist >= B) {
          // Flat interior zone: zero displacement (neutral 128)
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
          const u = Math.min(1.0, Math.max(0.0, info.dist / B));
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

          // Specular rim light calculation (Apple rim highlight)
          const dot = Math.max(0, info.nxOut * lightX + info.nyOut * lightY);
          // Falloff: quadratic drop towards the interior
          const falloff = Math.pow(1.0 - u, 2.2);
          const specAlpha = Math.round(dot * falloff * 255);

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
    const { id, width, height, saturate, specularSlope } = config;

    return `
      <filter id="${id}" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%">
        <!-- 1. Soft Pre-blur to prevent digital pixelation artifacts -->
        <feGaussianBlur in="SourceGraphic" stdDeviation="0.4" result="blurred_source" />

        <!-- 2. Snell's Law Displacement Map (Physical Bending) -->
        <feImage href="${maps.dispUrl}" x="0" y="0" width="${width}" height="${height}" result="displacement_map" />
        <feDisplacementMap in="blurred_source" in2="displacement_map" scale="${maps.maxDisp.toFixed(2)}"
                           xChannelSelector="R" yChannelSelector="G" result="displaced" />

        <!-- 3. Optical Saturation Boost (Chromatic amplification through glass) -->
        <feColorMatrix in="displaced" type="saturate" values="${saturate}" result="displaced_saturated" />

        <!-- 4. Mask Saturated Light to the Specular Highlight Bezel -->
        <feImage href="${maps.specUrl}" x="0" y="0" width="${width}" height="${height}" result="specular_layer" />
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
   * Generates all filters and inserts them into the DOM
   */
  buildAllFilters() {
    let container = document.getElementById('kube-liquid-glass-svg-defs');
    if (!container) {
      container = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      container.id = 'kube-liquid-glass-svg-defs';
      container.style.position = 'absolute';
      container.style.width = '0';
      container.style.height = '0';
      container.style.pointerEvents = 'none';
      container.setAttribute('aria-hidden', 'true');
      document.body.appendChild(container);
    }

    const capsuleXML = this.createFilterXML(this.configs.capsule);
    const buttonXML = this.createFilterXML(this.configs.button);
    const cardXML = this.createFilterXML(this.configs.card);

    container.innerHTML = `
      <defs>
        ${capsuleXML}
        ${buttonXML}
        ${cardXML}
        <!-- Legacy generic fallback filter -->
        <filter id="liquid-glass-filter" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.4" result="blurred" />
          <feDisplacementMap in="blurred" in2="blurred" scale="16" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    `;
  }
}

// Instantiate globally
if (typeof window !== 'undefined') {
  window.liquidGlassEngine = new LiquidGlassEngine();
}
