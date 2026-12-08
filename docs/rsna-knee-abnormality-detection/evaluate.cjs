const { Network, inspect, phantom, randomGenerator } = require("./lab.js");

const size = 72;
function examples(count, seed) {
  const random = randomGenerator(seed);
  return Array.from({ length: count }, (_, index) => {
    const label = index % 2;
    return { input: inspect(phantom(size, label, random), size).input, label };
  });
}

const training = examples(160, 512);
const test = examples(200, 811);
const model = new Network([2, 6, 1], 932);
for (let epoch = 0; epoch < 350; epoch++) model.train(training, .13);

const correct = [0, 0];
for (const { input, label } of test) {
  correct[label] += Number(Number(model.predict(input) >= .5) === label);
}

console.log(`Synthetic holdout: ${correct[0] + correct[1]}/200 correct`);
console.log(`Per class: ${correct[0]}/100 without an injected spot, ${correct[1]}/100 with one`);
console.log("Constant-class baseline: 100/200 correct");
