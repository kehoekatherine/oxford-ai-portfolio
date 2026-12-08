"use strict";

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

class Network {
  constructor(shape, seed) {
    const random = randomGenerator(seed);
    this.layers = shape.slice(1).map((size, layer) =>
      Array.from({ length: size }, () =>
        Array.from({ length: shape[layer] + 1 }, () => (random() - .5) * 2 / Math.sqrt(shape[layer]))));
  }

  forward(input) {
    const activations = [input];
    for (const [index, layer] of this.layers.entries()) {
      const previous = activations[index];
      const outputLayer = index === this.layers.length - 1;
      activations.push(layer.map(weights => {
        const z = previous.reduce((sum, value, feature) => sum + value * weights[feature], weights.at(-1));
        return outputLayer ? 1 / (1 + Math.exp(-z)) : Math.tanh(z);
      }));
    }
    return activations;
  }

  predict(input) {
    return this.forward(input).at(-1)[0];
  }

  train(batch, rate) {
    const gradients = this.layers.map(layer => layer.map(weights => weights.map(() => 0)));
    for (const { input, label } of batch) {
      const activations = this.forward(input);
      let delta = [activations.at(-1)[0] - label];
      for (let layer = this.layers.length - 1; layer >= 0; layer--) {
        const previous = activations[layer];
        delta.forEach((error, neuron) => {
          previous.forEach((value, feature) => { gradients[layer][neuron][feature] += error * value; });
          gradients[layer][neuron][previous.length] += error;
        });
        delta = previous.map((value, feature) => (1 - value ** 2) *
          this.layers[layer].reduce((sum, weights, neuron) => sum + weights[feature] * delta[neuron], 0));
      }
    }
    this.layers.forEach((layer, i) => layer.forEach((weights, j) => weights.forEach((_, k) => {
      weights[k] -= rate * gradients[i][j][k] / batch.length;
    })));
  }
}

function phantom(size, label, random, anatomy = {}) {
  const { shift = 0, tilt = 0, width = 1, spotStrength = 141, noise = 17 } = anatomy;
  const spotX = .35 + random() * .3;
  const spotY = .38 + random() * .25;
  return Float32Array.from({ length: size ** 2 }, (_, index) => {
    const y = Math.floor(index / size) / size;
    const x = ((index % size) / size - .5 - shift - tilt * (y - .5)) / width + .5;
    const ellipse = (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    const femur = ellipse(.49, .33, .24, .21);
    const tibia = ellipse(.51, .67, .23, .16);
    const bone = Math.min(femur, tibia);
    const tissue = 12 + 46 * Math.exp(-ellipse(.5, .5, .33, .42));
    const rim = 46 * Math.exp(-((bone - 1) ** 2) / .047);
    const spot = label * spotStrength * Math.exp(-ellipse(spotX, spotY, .039, .039));
    return tissue + 51 * Math.exp(-bone * 1.7) + rim + spot + noise * random();
  });
}

function inspect(pixels, size, { left = 0, top = 0, right = size, bottom = size } = {}) {
  const peaks = [];
  for (let y = top + 4; y < bottom - 4; y++) {
    for (let x = left + 4; x < right - 4; x++) {
      const i = y * size + x;
      const middle = (pixels[i] + pixels[i - 1] + pixels[i + 1] + pixels[i - size] + pixels[i + size]) / 5;
      const surrounding = (pixels[i - 4] + pixels[i + 4] + pixels[i - 4 * size] + pixels[i + 4 * size]) / 4;
      const contrast = middle - surrounding;
      if (contrast > 24) peaks.push({ x, y, contrast });
    }
  }
  peaks.sort((a, b) => b.contrast - a.contrast);
  return {
    peaks,
    input: [(peaks[0]?.contrast || 0) / 75, Math.min(peaks.length / 45, 2)]
  };
}

const blindCases = [
  { seed: 1421, label: 0, shift: -.024, width: .91, tilt: .07 },
  { seed: 2719, label: 1, shift: .012, width: 1.03, tilt: -.06 },
  { seed: 3823, label: 1, shift: -.014, width: .88, tilt: .04 },
  { seed: 4919, label: 0, shift: .02, width: 1.08, tilt: -.03 },
  { seed: 5701, label: 1, shift: -.016, width: 1.04, tilt: .1 },
  { seed: 6781, label: 0, shift: .026, width: .94, tilt: .02 },
  { seed: 7561, label: 0, shift: -.01, width: 1.1, tilt: -.08 },
  { seed: 8231, label: 1, shift: .006, width: .98, tilt: .06 },
  { seed: 9181, label: 0, shift: -.019, width: 1.02, tilt: -.09 },
  { seed: 10177, label: 1, shift: .021, width: .95, tilt: -.04 },
  { seed: 11213, label: 1, shift: -.031, width: 1.07, tilt: .05 },
  { seed: 12547, label: 0, shift: .029, width: .89, tilt: .04 }
];

function initialise() {
  const $ = id => document.getElementById(id);
  const size = 72;
  const input = $("input").getContext("2d");
  const overlay = $("overlay").getContext("2d");
  const source = document.createElement("canvas");
  source.width = source.height = size;
  const sourceContext = source.getContext("2d", { willReadFrequently: true });
  const trainingRandom = randomGenerator(512);
  const training = Array.from({ length: 160 }, (_, index) => {
    const label = index % 2;
    return { input: inspect(phantom(size, label, trainingRandom), size).input, label };
  });
  const detector = new Network([2, 6, 1], 932);
  for (let epoch = 0; epoch < 350; epoch++) detector.train(training, .13);
  const cases = $("cases");
  const originals = [...$("mri-references").querySelectorAll("figure")];
  let mode, index, pixels, bounds, score, renderVersion = 0;
  const show = message => { $("result").textContent = message; };

  function clearAnalysis() {
    pixels = null;
    bounds = undefined;
    overlay.clearRect(0, 0, 288, 288);
    input.clearRect(0, 0, 288, 288);
    $("detect").disabled = true;
    $("reveal").disabled = true;
    $("reference-panel").hidden = true;
    $("comparison-panel").hidden = true;
  }

  function readImage(image) {
    const scale = size / Math.max(image.width, image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    const x = (size - width) / 2;
    const y = (size - height) / 2;
    bounds = { left: Math.ceil(x), top: Math.ceil(y), right: Math.floor(x + width), bottom: Math.floor(y + height) };
    sourceContext.fillStyle = "#000";
    sourceContext.fillRect(0, 0, size, size);
    sourceContext.drawImage(image, x, y, width, height);
    const rgba = sourceContext.getImageData(0, 0, size, size).data;
    pixels = Float32Array.from({ length: size ** 2 }, (_, i) =>
      .2126 * rgba[i * 4] + .7152 * rgba[i * 4 + 1] + .0722 * rgba[i * 4 + 2]);
  }

  async function newSample(nextIndex) {
    const version = ++renderVersion;
    mode = $("mode").value;
    index = nextIndex;
    cases.value = String(index);
    $("image").value = "";
    clearAnalysis();
    $("input").hidden = mode === "mri";
    $("original-mri").hidden = mode !== "mri";
    const count = mode === "mri" ? originals.length : blindCases.length;
    if (mode === "mri") {
      const original = $("original-mri");
      const url = originals[index].querySelector("img").dataset.src;
      original.alt = `Published knee MRI, case ${index + 1} of ${count}`;
      original.src = url;
      show(`Loading MRI case ${index + 1} of ${count}…`);
      try {
        const response = await fetch(url, { referrerPolicy: "no-referrer" });
        if (!response.ok) throw new Error("MRI request failed");
        const bitmap = await createImageBitmap(await response.blob());
        try {
          if (version !== renderVersion) return;
          readImage(bitmap);
        } finally {
          bitmap.close();
        }
      } catch {
        if (version !== renderVersion) return;
        show("The source image could not be read for contrast analysis. You can still reveal its published finding.");
        $("reveal").disabled = false;
        return;
      }
    } else {
      const example = blindCases[index];
      pixels = phantom(size, example.label, randomGenerator(example.seed), example);
      const frame = sourceContext.createImageData(size, size);
      pixels.forEach((value, i) => frame.data.set([value, value, value, 255], i * 4));
      sourceContext.putImageData(frame, 0, 0);
      input.drawImage(source, 0, 0, 288, 288);
    }
    $("detect").disabled = false;
    show(`Case ${index + 1} of ${count} ready. Select Analyze image to begin.`);
  }

  function resetCases() {
    cases.replaceChildren();
    const count = $("mode").value === "mri" ? originals.length : blindCases.length;
    for (let i = 0; i < count; i++) {
      const option = document.createElement("option");
      option.value = String(i);
      option.textContent = `Case ${String(i + 1).padStart(2, "0")}`;
      cases.append(option);
    }
    newSample(0);
  }

  $("mode").onchange = resetCases;
  cases.onchange = () => newSample(Number(cases.value));
  $("sample").onclick = () => newSample((Number(cases.value) + 1) % cases.options.length);

  $("image").onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
      show("Choose a PNG, JPEG or WebP up to 10 MB.");
      return;
    }
    const version = ++renderVersion;
    mode = "upload";
    clearAnalysis();
    $("input").hidden = false;
    $("original-mri").hidden = true;
    show("Loading image…");
    try {
      const bitmap = await createImageBitmap(file);
      try {
        if (version !== renderVersion) return;
        readImage(bitmap);
      } finally {
        bitmap.close();
      }
      input.drawImage(source, 0, 0, 288, 288);
      $("detect").disabled = false;
      show("Photo ready. Select Analyze image to inspect pixel contrast.");
    } catch {
      if (version === renderVersion) show("The uploaded image could not be opened.");
    }
  };

  $("detect").onclick = () => {
    const features = inspect(pixels, size, bounds);
    overlay.drawImage(source, 0, 0, 288, 288);
    overlay.fillStyle = "rgba(255, 183, 74, .65)";
    for (const { x, y } of features.peaks) overlay.fillRect(x * 4, y * 4, 4, 4);
    if (mode === "synthetic") {
      score = detector.predict(features.input);
      show(`Prediction: ${score >= .5 ? "injected bright spot" : "no injected bright spot"}. Bright-spot model score: ${(score * 100).toFixed(1)}%.`);
    } else {
      const count = features.peaks.length;
      const peak = features.peaks[0]?.contrast;
      show(count ? `Flagged ${count} sample locations. The strongest local brightness difference was ${peak.toFixed(1)} on a 0–255 scale.` : "No locations exceeded the local brightness threshold.");
    }
    $("reveal").disabled = mode === "upload";
  };

  $("reveal").onclick = () => {
    if (mode === "mri") {
      const reference = originals[index].querySelectorAll("details p");
      $("reference").replaceChildren(...Array.from(reference, item => item.cloneNode(true)));
      $("comparison").textContent = "Clinical agreement is unscored. The algorithm measures pixel contrast, while the published caption describes anatomy and clinical findings. The reference has no pixel-level labels for an overlap score.";
    } else {
      const label = blindCases[index].label;
      $("reference").textContent = label ? "A bright spot was added." : "No bright spot was added.";
      $("comparison").textContent = Number(score >= .5) === label ? "The prediction matches the synthetic label." : "The prediction differs from the synthetic label.";
    }
    $("reference-panel").hidden = false;
    $("comparison-panel").hidden = false;
    $("reveal").disabled = true;
  };

  resetCases();
  startSimulation($);
}

function startSimulation($) {
  const context = $("plot").getContext("2d");
  const resolution = 48;
  const surface = document.createElement("canvas");
  surface.width = surface.height = resolution;
  const surfaceContext = surface.getContext("2d");
  const frame = surfaceContext.createImageData(resolution, resolution);
  const graph = $("network").getContext("2d");
  const historyPlot = $("loss").getContext("2d");
  const tileSize = 26;
  const tile = graph.createImageData(tileSize, tileSize);
  let seed = 748;
  let training, holdout, network, step, timer, batchRandom, history;

  function generate() {
    const random = randomGenerator(seed);
    const isCircle = $("dataset").value === "circle";
    const noise = Number($("noise").value) / 100;
    const points = Array.from({ length: 450 }, () => {
      const input = [random() * 2 - 1, random() * 2 - 1];
      const label = isCircle ? Math.hypot(...input) < .78 : input[0] * input[1] >= 0;
      return { input, label: Number(label !== (random() < noise)) };
    });
    const count = Math.round(points.length * Number($("share").value) / 100);
    training = points.slice(0, count);
    holdout = points.slice(count);
  }

  function colour(value) {
    const strength = Math.min(1, Math.abs(value));
    const target = value >= 0 ? [65, 145, 190] : [227, 144, 61];
    return target.map((channel, i) => Math.round(248 - i * 3 + strength * (channel - 248 + i * 3)));
  }

  function drawNetwork() {
    graph.clearRect(0, 0, 680, 414);
    const widths = [2, ...network.layers.map(layer => layer.length)];
    const nodes = widths.map((count, layer) => Array.from({ length: count }, (_, n) =>
      ({ x: 19 + layer * 124, y: 45 + n * 50 })));
    graph.font = "15px system-ui";
    graph.fillStyle = "#1b2c32";
    for (const [index, title] of ["Features", "Layer 1", "Layer 2", "Layer 3", "Layer 4", "Output"].entries()) {
      graph.fillText(title, nodes[index][0].x, 23);
    }

    for (const [layer, weights] of network.layers.entries()) {
      weights.forEach((neuron, target) => {
        const end = nodes[layer + 1][target];
        nodes[layer].forEach((start, feature) => {
          const weight = neuron[feature];
          graph.beginPath();
          graph.moveTo(start.x + tileSize, start.y + tileSize / 2);
          graph.bezierCurveTo(start.x + 72, start.y + tileSize / 2,
            end.x - 42, end.y + tileSize / 2, end.x, end.y + tileSize / 2);
          graph.strokeStyle = `rgb(${colour(Math.tanh(weight)).join(" ")})`;
          graph.lineWidth = .65 + 3.2 * Math.tanh(Math.abs(weight));
          graph.stroke();
        });
      });
    }

    const grid = Array.from({ length: tileSize ** 2 }, (_, i) => network.forward([
      (2 * (i % tileSize) + 1) / tileSize - 1,
      1 - (2 * Math.floor(i / tileSize) + 1) / tileSize
    ]));
    nodes.forEach((column, layer) => column.forEach(({ x, y }, neuron) => {
      for (const [pixel, activation] of grid.entries()) {
        const value = activation[layer][neuron];
        tile.data.set([...colour(layer === nodes.length - 1 ? 2 * value - 1 : value), 255], pixel * 4);
      }
      graph.putImageData(tile, x, y);
      graph.strokeStyle = "#375952";
      graph.lineWidth = 1.5;
      graph.strokeRect(x, y, tileSize, tileSize);
      if (!layer) graph.fillText(neuron === 0 ? "x" : "y", x + 35, y + 18);
    }));
  }

  function drawLoss() {
    historyPlot.clearRect(0, 0, 288, 66);
    const ceiling = Math.max(.8, ...history.flat());
    historyPlot.lineWidth = 2;
    for (const [index, stroke] of ["#256a8a", "#a85819"].entries()) {
      historyPlot.strokeStyle = stroke;
      historyPlot.beginPath();
      history.forEach((pair, i) => {
        const x = 4 + i * 280 / Math.max(history.length - 1, 1);
        const y = 62 - 56 * pair[index] / ceiling;
        if (i) historyPlot.lineTo(x, y);
        else historyPlot.moveTo(x, y);
      });
      historyPlot.stroke();
    }
  }

  function loss(data) {
    return data.reduce((sum, point) => {
      const score = network.predict(point.input);
      return sum - Math.log(Math.max(1e-8, point.label ? score : 1 - score));
    }, 0) / data.length;
  }

  function draw() {
    for (let y = 0; y < resolution; y++) {
      for (let x = 0; x < resolution; x++) {
        const p = network.predict([(2 * x + 1) / resolution - 1, 1 - (2 * y + 1) / resolution]);
        const value = $("discrete").checked ? (p >= .5 ? 1 : -1) : 2 * p - 1;
        frame.data.set([...colour(value), 255], (y * resolution + x) * 4);
      }
    }
    surfaceContext.putImageData(frame, 0, 0);
    context.drawImage(surface, 0, 0, 288, 288);
    const visible = $("test").checked ? holdout : training;
    for (const { input: [x, y], label } of visible) {
      context.beginPath();
      context.arc((x + 1) * 144, (1 - y) * 144, $("test").checked ? 2 : 3, 0, Math.PI * 2);
      context.fillStyle = label ? "#185893" : "#934013";
      context.fill();
      context.strokeStyle = "#fff";
      context.stroke();
    }
    const losses = [loss(training), loss(holdout)];
    if (history.at(-1)?.step !== step) {
      history.push(Object.assign(losses, { step }));
      if (history.length > 150) history.shift();
    }
    $("steps").textContent = `Batch steps ${step}`;
    $("metrics").textContent = `Training loss ${losses[0].toFixed(3)} · Holdout loss ${losses[1].toFixed(3)}`;
    drawNetwork();
    drawLoss();
  }

  function advance(steps) {
    for (let i = 0; i < steps; i++) {
      const batch = Array.from({ length: Number($("batch").value) }, () => training[Math.floor(batchRandom() * training.length)]);
      network.train(batch, Number($("rate").value));
      step++;
    }
    draw();
  }

  function pause() {
    clearInterval(timer);
    timer = undefined;
    $("play").textContent = "Play";
  }

  function reset() {
    pause();
    network = new Network([2, 4, 5, 7, 2, 1], 40511);
    batchRandom = randomGenerator(469);
    step = 0;
    history = [];
    generate();
    draw();
  }

  $("play").onclick = () => {
    if (timer) {
      pause();
      return;
    }
    timer = setInterval(() => advance(20), 120);
    $("play").textContent = "Pause";
  };
  $("step").onclick = () => { pause(); advance(1); };
  $("reset").onclick = reset;
  $("test").onchange = draw;
  $("discrete").onchange = draw;
  $("dataset").onchange = reset;
  for (const [id, suffix] of [["share", "%"], ["noise", "%"], ["batch", ""]]) {
    $(id).oninput = () => { $(id + "-value").textContent = $(id).value + suffix; };
    if (id !== "batch") $(id).onchange = reset;
  }
  $("regenerate").onclick = () => { seed++; reset(); };
  reset();
}

if (typeof document !== "undefined") initialise();

if (typeof module !== "undefined") module.exports = { Network, inspect, phantom, randomGenerator };
