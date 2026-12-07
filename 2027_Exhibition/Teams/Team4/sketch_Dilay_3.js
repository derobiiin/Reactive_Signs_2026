
// Reactive Signs 2026
// Amelia's poster variant
// VERSION 4.0 — HIGH CONTRAST LIQUID WATER

let startX = [];
let startY = [];
let targetX = [];
let targetY = [];
let radius = [];

let num = 24;
let merge = 0;
let scaleAmount = 1;
let movement = 0;

let spacing = 9;
let whiteScale = 1.5;

// Light settings
let lightHeight = 120;
let lightRange = 340;

// Fluid settings
let fluidSpeed = 0.009;
let fluidStrength = 150;

function setup() {
  createPosterCanvas();
  pixelDensity(1);
  noStroke();
  rectMode(CENTER);

  for (let i = 0; i < num; i++) {
    startX[i] = random(width);
    startY[i] = random(height);

    targetX[i] = random(width * 0.2, width * 0.8);
    targetY[i] = random(height * 0.2, height * 0.8);

    radius[i] = random(45, 85);
  }
}

function draw() {
  background(0);

  let time = frameCount * fluidSpeed;

  // Safe tracking fallback
  let trackedX = width * 0.5;
  let trackedY = 0.5;

  if (typeof poster !== "undefined") {
    if (poster.position &&
        Number.isFinite(poster.position.x)) {
      trackedX = constrain(poster.position.x, 0, width);
    }

    if (poster.posNormal &&
        Number.isFinite(poster.posNormal.y)) {
      trackedY = constrain(poster.posNormal.y, 0, 1);
    }
  }

  // Horizontal interaction
  let targetMerge = constrain(trackedX / width, 0, 1);
  merge = lerp(merge, targetMerge, 0.04);

  let targetMovement = map(
    trackedX, 0, width, -width * 0.35, width * 0.35
  );

  movement = lerp(movement, targetMovement, 0.04);

  // Vertical interaction
  let growth = pow(trackedY, 1.2);

  let targetScale = map(growth, 0, 1, 0.8, 4.5);

  scaleAmount = lerp(
    scaleAmount,
    targetScale,
    0.05
  );

  let currentX = [];
  let currentY = [];
  let whiteShapes = [];

  // ORGANIC LIQUID MOVEMENT
  for (let i = 0; i < num; i++) {

    let driftX = map(
      noise(startX[i] * 0.004,
            startY[i] * 0.004,
            time),
      0, 1, -110, 110
    );

    let driftY = map(
      noise(startX[i] * 0.004 + 500,
            startY[i] * 0.004,
            time),
      0, 1, -90, 90
    );

    currentX[i] =
      lerp(startX[i], targetX[i], merge)
      + movement + driftX;

    currentY[i] =
      lerp(startY[i], targetY[i], merge)
      + driftY;
  }

  // LIQUID FIELD
  for (let x = 0; x < width; x += spacing) {
    for (let y = 0; y < height; y += spacing) {

      let field = 0;
      let gradientX = 0;
      let gradientY = 0;

      // Fluid deformation
      let waveX = x + map(
        noise(x * 0.004, y * 0.008, time),
        0, 1, -fluidStrength, fluidStrength
      );

      let waveY = y + map(
        noise(x * 0.008 + 500, y * 0.004, time),
        0, 1, -90, 90
      );

      waveX += map(
        noise(x * 0.015, y * 0.015, time * 0.7),
        0, 1, -30, 30
      );

      waveY += map(
        noise(x * 0.015 + 500, y * 0.015, time * 0.7),
        0, 1, -25, 25
      );

      // Metaball calculation
      for (let i = 0; i < num; i++) {

        let dx = waveX - currentX[i];
        let dy = waveY - currentY[i];

        dx -= width * round(dx / width);

        let r = radius[i] * scaleAmount;

        let distanceSquared =
          dx * dx + dy * dy + 1;

        let influence =
          r * r / distanceSquared;

        let strength = influence * influence;

        field += strength;

        gradientX -=
          4 * strength * dx / distanceSquared;

        gradientY -=
          4 * strength * dy / distanceSquared;
      }

      // Always visible liquid surface
      if (field > 0.08) {

        // Surface normals
        let normalX =
          -gradientX * 42 / (1 + field);

        let normalY =
          -gradientY * 42 / (1 + field);

        let normalZ = 1;

        let normalLength = sqrt(
          normalX * normalX +
          normalY * normalY +
          normalZ * normalZ
        );

        normalX /= normalLength;
        normalY /= normalLength;
        normalZ /= normalLength;

        // Light source follows tracking
        let lightX = trackedX - x;
        let lightY = height / 2 - y;
        let lightZ = lightHeight;

        let lightLength = sqrt(
          lightX * lightX +
          lightY * lightY +
          lightZ * lightZ
        );

        lightX /= lightLength;
        lightY /= lightLength;
        lightZ /= lightLength;

        // Diffuse light
        let diffuse = max(
          0,
          normalX * lightX +
          normalY * lightY +
          normalZ * lightZ
        );

        // Specular reflection
        let halfX = lightX;
        let halfY = lightY;
        let halfZ = lightZ + 1;

        let halfLength = sqrt(
          halfX * halfX +
          halfY * halfY +
          halfZ * halfZ
        );

        halfX /= halfLength;
        halfY /= halfLength;
        halfZ /= halfLength;

        let reflection = max(
          0,
          normalX * halfX +
          normalY * halfY +
          normalZ * halfZ
        );

        let highlight = pow(reflection, 24);

        // Light falloff
        let lightDistance = dist(
          trackedX, height / 2, x, y
        );

        let falloff = 1 / (
          1 + pow(lightDistance / lightRange, 2)
        );

        let rim = pow(1 - normalZ, 2);

        // High contrast lighting
        let light =
          0.08 +
          (diffuse * 1.4 +
           highlight * 2.0) * falloff +
          rim * 0.35;

        // Water reflections
        let waterReflection = noise(
          waveX * 0.012,
          waveY * 0.012,
          time
        );

        light += waterReflection * 0.12;

        light = constrain(light, 0, 1);

        // Shape size
        let size = map(light, 0, 1, 5, 16);

        size += noise(
          x * 0.02, y * 0.02, time
        ) * 3;

        // Organic placement
        let px = x + noise(x * 0.8, y) * 2;
        let py = y + noise(x, y * 0.8) * 2;

        let shadow = noise(
          (waveX - movement) * 0.008,
          waveY * 0.008,
          time * 0.5
        );

        let selection = (
          (sin(x * 127.1 + y * 311.7)
          * 43758.5453 % 1 + 1) % 1
        );

        let edge = smoothstep(0.08, 0.5, field);

        // PURE WHITE REFLECTIONS
        if (light > 0.72) {

          whiteShapes.push({
            x: px,
            y: py,
            size: size * whiteScale,
            type: "square"
          });

        } else if (light > 0.42) {

          whiteShapes.push({
            x: px,
            y: py,
            size: size * whiteScale,
            type: "circle"
          });

        // MID GREY SURFACE
        } else if (light > 0.20) {

          fill(map(light, 0.20, 0.42, 110, 210));

          circle(
            px,
            py,
            size * (0.9 + edge * 0.3)
          );

          if (selection < 0.4) {
            fill(0);
            circle(px, py, size * 0.38);
          }

        // DARK SHADOWS
        } else {

          if (shadow > 0.42 && field > 0.15) {

            fill(75);
            circle(px, py, size);

            if (selection > 0.7) {
              fill(0);
              circle(px, py, size * 0.5);
            }
          }
        }
      }
    }
  }

  // WHITE HIGHLIGHTS ON TOP
  fill(255);

  for (let s of whiteShapes) {

    if (s.type === "square") {
      square(s.x, s.y, s.size);
    } else {
      circle(s.x, s.y, s.size);
    }
  }
}

// Smooth transitions
function smoothstep(a, b, x) {
  let t = constrain((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}