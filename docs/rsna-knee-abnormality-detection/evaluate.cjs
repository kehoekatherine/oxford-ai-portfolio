const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { Network, inspect, phantom, randomGenerator } = require("./lab.js");

const size = 72;
function examples(count, seed, anatomy) {
  const random = randomGenerator(seed);
  return Array.from({ length: count }, (_, index) => {
    const label = index % 2;
    const pixels = phantom(size, label, random, anatomy);
    const displayedPixels = Uint8ClampedArray.from(pixels);
    const hash = createHash("sha256").update(displayedPixels).digest("hex");
    return { input: inspect(pixels, size).input, label, hash };
  });
}

const training = examples(160, 512);
const holdout = examples(200, 811);
const stress = examples(200, 913, { spotStrength: 65, noise: 40, width: .88, tilt: .12 });
const seen = new Set(training.map(example => example.hash));
for (const [name, split] of [["same-generator holdout", holdout], ["shifted synthetic test", stress]]) {
  const overlap = split.filter(example => seen.has(example.hash)).length;
  assert.equal(overlap, 0, `Training images repeated in ${name}`);
  console.log(`${name}: ${overlap} exact displayed-image duplicates with training`);
}

const model = new Network([2, 6, 1], 932);
for (let epoch = 0; epoch < 350; epoch++) model.train(training, .13);
for (const [name, split] of [["Same-generator holdout", holdout], ["Shifted synthetic test", stress]]) {
  const correct = [0, 0];
  for (const { input, label } of split) {
    correct[label] += Number(Number(model.predict(input) >= .5) === label);
  }
  console.log(`${name}: ${correct[0] + correct[1]}/200 correct (${correct[0]}/100 without a spot, ${correct[1]}/100 with one)`);
}
console.log("Constant-class baseline: 100/200 correct on either test");
