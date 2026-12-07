
// REACTIVE SIGNS 2026
// AMELIA — VERSION 3: LIQUID REFLECTION

let startX = [];
let startY = [];
let targetX = [];
let targetY = [];
let radius = [];
let phase = [];

let num = 24;
let merge = 0;
let scaleAmount = 1;
let movement = 0;

let spacing = 9;

// Water settings
let fluidSpeed = 0.004;
let fluidStrength = 65;
let rippleStrength = 18;

// Reflection settings
let lightHeight = 180;
let lightRange = 380;
let reflectionPower = 32;

// Liquid settings
let fieldThreshold = 0.055;
let edgeThreshold = 0.22;

function setup() {
  createPosterCanvas();
  pixelDensity(1);
  noStroke();
  rectMode(CENTER);

  for (let i = 0; i < num; i++) {
    startX[i] = random(40, width - 40);
    startY[i] = random(40, height - 40);

    targetX[i] = random(width * 0.3, width * 0.7);
    targetY[i] = random(height * 0.3, height * 0.7);

    radius[i] = random(35, 65);
    phase[i] = random(TWO_PI);
  }
}

function draw() {
  background(8);

  let time = frameCount * fluidSpeed;

  // TRACKING
  let trackedX = constrain(poster.position.x, 0, width);
  let trackedY = constrain(poster.posNormal.y, 0, 1);

  // LEFT TO RIGHT: MOVING REFLECTION
  let targetMovement = map(
    trackedX, 0, width, -width * 0.3, width * 0.3
  );

  movement = lerp(movement, targetMovement, 0.04);

  // BACKWARD MOVEMENT: LIQUID TRANSFORMATION
  let depth = pow(trackedY, 1.7);

  let targetMerge = map(depth, 0.15, 0.85, 0, 1);
  merge = lerp(
    merge,
    constrain(targetMerge, 0, 1),
    0.035
  );

  let targetScale = map(depth, 0, 1, 0.65, 2.8);
  scaleAmount = lerp(scaleAmount, targetScale, 0.04);

  let water = smoothstep(0.15, 0.95, depth);

  // REFLECTION LIGHT POSITION
  let lightX = lerp(
    trackedX,
    width * 0.5 + movement,
    0.15
  );

  let lightY = height * 0.35;

  let currentX = [];
  let currentY = [];
  let highlights = [];

  // PARTICLE MOVEMENT AND MERGING
  for (let i = 0; i < num; i++) {

    let driftX = map(
      noise(startX[i] * 0.003, time),
      0, 1, -100, 100
    );

    let driftY = map(
      noise(startY[i] * 0.003, time + 100),
      0, 1, -100, 100
    );

    let orbit = time * 0.7 + phase[i];

    let orbitX = cos(orbit) * 25 * (1 - merge);
    let orbitY = sin(orbit) * 25 * (1 - merge);

    currentX[i] =
      lerp(startX[i], targetX[i], merge)
      + driftX * (1 - merge * 0.5)
      + movement * 0.35
      + orbitX;

    currentY[i] =
      lerp(startY[i], targetY[i], merge)
      + driftY * (1 - merge * 0.5)
      + orbitY;
  }

  // LIQUID SURFACE
  for (let x = 0; x < width; x += spacing) {
    for (let y = 0; y < height; y += spacing) {

      // ORGANIC WATER DISTORTION
      let waveX = x;
      let waveY = y;

      waveX += map(
        noise(x * 0.004, y * 0.004, time),
        0, 1, -fluidStrength, fluidStrength
      );

      waveY += map(
        noise(x * 0.004 + 500, y * 0.004, time),
        0, 1, -fluidStrength, fluidStrength
      );

      // HORIZONTAL RIPPLE MOVEMENT
      waveY += sin(
        x * 0.018 - time * 3 + movement * 0.012
      ) * rippleStrength;

      waveX += cos(
        y * 0.016 + time * 2
      ) * rippleStrength * 0.5;

      // SECONDARY WATER WAVES
      waveY += sin(
        x * 0.035 + time * 2.5
      ) * 7 * water;

      waveX += cos(
        y * 0.025 - time * 2
      ) * 8 * water;

      // LIQUID FIELD AND SURFACE GRADIENT
      let field = 0;
      let gradientX = 0;
      let gradientY = 0;

      for (let i = 0; i < num; i++) {

        let dx = waveX - currentX[i];
        let dy = waveY - currentY[i];

        let r = radius[i] * scaleAmount;

        let distanceSquared =
          dx * dx + dy * dy + 1;

        let influence =
          (r * r) / distanceSquared;

        let strength = influence * influence;

        field += strength;

        gradientX -=
          4 * strength * dx / distanceSquared;

        gradientY -=
          4 * strength * dy / distanceSquared;
      }

      // SURFACE THRESHOLD
      if (field < fieldThreshold) continue;

      // CALCULATE SURFACE NORMALS
      let normalX = -gradientX * 30;
      let normalY = -gradientY * 30;
      let normalZ = 1;

      // ADD NATURAL WATER RIPPLE NORMALS
      normalX += cos(
        x * 0.025 + time * 2
      ) * 0.3 * water;

      normalY += sin(
        y * 0.025 - time * 2
      ) * 0.3 * water;

      let normalLength = sqrt(
        normalX * normalX +
        normalY * normalY +
        normalZ * normalZ
      );

      normalX /= normalLength;
      normalY /= normalLength;
      normalZ /= normalLength;

      // LIGHT DIRECTION
      let lx = lightX - x;
      let ly = lightY - y;
      let lz = lightHeight;

      let lightDistance = sqrt(
        lx * lx + ly * ly + lz * lz
      );

      lx /= lightDistance;
      ly /= lightDistance;
      lz /= lightDistance;

      // DIFFUSE LIGHT
      let diffuse = max(
        0,
        normalX * lx +
        normalY * ly +
        normalZ * lz
      );

      // SPECULAR WATER REFLECTION
      let hx = lx;
      let hy = ly;
      let hz = lz + 1;

      let halfLength = sqrt(
        hx * hx + hy * hy + hz * hz
      );

      hx /= halfLength;
      hy /= halfLength;
      hz /= halfLength;

      let specular = max(
        0,
        normalX * hx +
        normalY * hy +
        normalZ * hz
      );

      let reflection = pow(
        specular,
        reflectionPower
      );

      // REFLECTION INTENSITY
      let falloff =
        1 / (1 + (dist(lightX, lightY, x, y) /
        lightRange) ** 2);

      // MOVING HORIZONTAL LIGHT BAND
      let lightBand = exp(
        -pow(
          (x - lightX) / (width * 0.18),
          2
        )
      );

      // COMBINE LIGHT SOURCES
      let light =
        0.10 +
        diffuse * 0.55 * falloff +
        reflection * 1.8 * falloff +
        lightBand * 0.35 * water;

      // SURFACE EDGE REFLECTION
      let rim = pow(1 - normalZ, 2);

      light += rim * 0.35 * water;

      light = constrain(light, 0, 1);

      // LIQUID SURFACE TEXTURE
      let texture = noise(
        waveX * 0.012,
        waveY * 0.012,
        time
      );

      light += map(texture, 0, 1, -0.08, 0.08);
      light = constrain(light, 0, 1);

      // PARTICLE SIZE
      let size = map(light, 0, 1, 4, 13);

      size += noise(x * 0.02, y * 0.02);
      size *= 1 + water * 0.25;

      // EDGE GRADIENT
      let edge = constrain(
        map(field, fieldThreshold, edgeThreshold, 0, 1),
        0, 1
      );

      // GEOMETRIC PLACEMENT
      let px = x + noise(x * 0.08, y * 0.08) * 2;
      let py = y + noise(x * 0.08 + 500, y * 0.08) * 2;

      let selection = noise(x * 0.12, y * 0.12);

      // DARK TRANSITION AREAS
      if (field < edgeThreshold) {

        let gray = map(edge, 0, 1, 15, 145);

        fill(gray);
        circle(px, py, size * edge);

      }

      // BRIGHT SPECULAR REFLECTIONS
      else if (light > 0.78) {

        highlights.push({
          x: px,
          y: py,
          size: size * 1.3,
          brightness: 255
        });

      }

      // WHITE REFLECTIVE SURFACE
      else if (light > 0.48) {

        highlights.push({
          x: px,
          y: py,
          size: size,
          brightness: map(light, 0.48, 0.78, 205, 250)
        });

      }

      // SILVER WATER
      else if (light > 0.25) {

        let gray = map(light, 0.25, 0.48, 90, 195);

        fill(gray);

        if (selection > 0.55) {
          square(px, py, size * 0.85);
        } else {
          circle(px, py, size * 0.85);
        }

      }

      // DARK WATER SHADOWS
      else {

        fill(map(light, 0, 0.25, 25, 90));
        circle(px, py, size * 0.75);

      }
    }
  }

  // DRAW REFLECTIONS ABOVE THE SURFACE
  noStroke();

  for (let s of highlights) {
    fill(s.brightness);
    circle(s.x, s.y, s.size);
  }
}

// SMOOTH TRANSITION FUNCTION
function smoothstep(a, b, x) {
  let t = constrain((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
