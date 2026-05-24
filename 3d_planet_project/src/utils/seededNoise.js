export function fractalNoise2d(x, y, octaves, persistence, seed) {
  let amplitude = 1;
  let frequency = 1;
  let total = 0;
  let maxValue = 0;

  for (let octave = 0; octave < octaves; octave += 1) {
    total += smoothNoise2d(x * frequency, y * frequency, seed + octave * 101) * amplitude;
    maxValue += amplitude;
    amplitude *= persistence;
    frequency *= 2;
  }

  return total / maxValue;
}

function smoothNoise2d(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const sx = fade(x - x0);
  const sy = fade(y - y0);

  const n00 = valueNoise(x0, y0, seed);
  const n10 = valueNoise(x1, y0, seed);
  const n01 = valueNoise(x0, y1, seed);
  const n11 = valueNoise(x1, y1, seed);

  const ix0 = lerp(n00, n10, sx);
  const ix1 = lerp(n01, n11, sx);
  return lerp(ix0, ix1, sy);
}

function valueNoise(x, y, seed) {
  let value = x * 374761393 + y * 668265263 + seed * 1442695041;
  value = (value ^ (value >> 13)) * 1274126177;
  value = value ^ (value >> 16);
  return ((value >>> 0) % 10000) / 10000;
}

function fade(value) {
  return value * value * value * (value * (value * 6 - 15) + 10);
}

function lerp(a, b, amount) {
  return a + (b - a) * amount;
}
