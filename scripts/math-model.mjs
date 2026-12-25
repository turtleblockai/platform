// Stand-in for the game's JavaScript math (node --import ./scripts/math-model.mjs scripts/validate-*.mjs). Same file as turtleblockai-world tools/math-model.mjs.
// The game's engine is not V8: its sin and cos can differ from Node's in the last bit. TB_MATH picks the model:
//   snap12 (default): sin and cos rounded to 12 decimals, which reproduced the 0.6.0 Triangle walk on the preview world exactly
//   up / down: sin and cos a couple of bits high or low
const mode = process.env.TB_MATH || "snap12";
const sin = Math.sin, cos = Math.cos;
const models = {
  snap12: [x => Math.round(sin(x) * 1e12) / 1e12, x => Math.round(cos(x) * 1e12) / 1e12],
  up: [x => sin(x) * (1 + 4e-16), x => cos(x) * (1 + 4e-16)],
  down: [x => sin(x) * (1 - 4e-16), x => cos(x) * (1 - 4e-16)],
};
if (!models[mode]) throw new Error(`TB_MATH=${mode}: use snap12, up, or down`);
[Math.sin, Math.cos] = models[mode];
export const MATH_MODEL = mode;
