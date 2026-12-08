"use strict";

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const objectives = {
  "cross-entropy": {
    value: (score, label) => -Math.log(Math.max(1e-8, label ? score : 1 - score)),
    delta: (score, label) => score - label
  },
  mse: {
    value: (score, label) => (score - label) ** 2,
    delta: (score, label) => 2 * (score - label) * score * (1 - score)
  }
};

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

  train(batch, rate, objective) {
    const gradients = this.layers.map(layer => layer.map(weights => weights.map(() => 0)));
    for (const { input, label } of batch) {
      const activations = this.forward(input);
      let delta = [objective.delta(activations.at(-1)[0], label)];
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

function startSimulation($) {
  const context = $("plot").getContext("2d");
  const resolution = 48;
  const surface = document.createElement("canvas");
  surface.width = surface.height = resolution;
  const surfaceContext = surface.getContext("2d");
  const frame = surfaceContext.createImageData(resolution, resolution);
  const graphCanvas = $("network");
  const graph = graphCanvas.getContext("2d");
  const historyPlot = $("loss").getContext("2d");
  const tileSize = 26;
  const tile = graph.createImageData(tileSize, tileSize);
  let seed = 748;
  let training, holdout, network, step, timer, batchRandom, history, objective;
  const widths = [4, 5, 7, 2, 4];

  function renderWidthControls() {
    const controls = $("width-controls");
    controls.replaceChildren();
    const count = Number($("layers").value);
    for (let layer = 0; layer < count; layer++) {
      const label = document.createElement("label");
      label.textContent = `Layer ${layer + 1} neurons`;
      const select = document.createElement("select");
      for (let width = 1; width <= 8; width++) select.append(new Option(width, width));
      select.value = String(widths[layer]);
      select.onchange = () => {
        widths[layer] = Number(select.value);
        restart();
      };
      label.append(select);
      controls.append(label);
    }
  }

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
    graph.clearRect(0, 0, graphCanvas.width, graphCanvas.height);
    const columnWidths = [2, ...network.layers.map(layer => layer.length)];
    const nodes = columnWidths.map((count, layer) => Array.from({ length: count }, (_, n) =>
      ({ x: 19 + layer * 124, y: 45 + n * 50 })));
    graph.font = "15px system-ui";
    graph.fillStyle = "#1b2c32";
    const titles = ["Features", ...nodes.slice(1, -1).map((_, index) => `Layer ${index + 1}`), "Output"];
    titles.forEach((title, index) => graph.fillText(title, nodes[index][0].x, 23));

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
    const ceiling = Math.max(.05, ...history.flat()) * 1.05;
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

  function measure(data) {
    let loss = 0;
    let wrong = 0;
    for (const { input, label } of data) {
      const score = network.predict(input);
      loss += objective.value(score, label);
      wrong += Number(Number(score >= .5) !== label);
    }
    return { loss: loss / data.length, error: 100 * wrong / data.length };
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
    const [trainMetrics, holdoutMetrics] = [measure(training), measure(holdout)];
    const losses = [trainMetrics.loss, holdoutMetrics.loss];
    if (history.at(-1)?.step !== step) {
      history.push(Object.assign(losses, { step }));
      if (history.length > 150) history.shift();
    }
    $("steps").textContent = `Batch steps ${step}`;
    $("metrics").textContent = `Training loss ${losses[0].toFixed(3)} · Holdout loss ${losses[1].toFixed(3)}`;
    $("classification-error").textContent = `Misclassified at 0.5: training ${trainMetrics.error.toFixed(1)}% · holdout ${holdoutMetrics.error.toFixed(1)}%`;
    drawNetwork();
    drawLoss();
  }

  function advance(steps) {
    for (let i = 0; i < steps; i++) {
      const batch = Array.from({ length: Number($("batch").value) }, () => training[Math.floor(batchRandom() * training.length)]);
      network.train(batch, Number($("rate").value), objective);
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
    const hidden = widths.slice(0, Number($("layers").value));
    const shape = [2, ...hidden, 1];
    objective = objectives[$("objective").value];
    network = new Network(shape, 40511);
    graphCanvas.width = 77 + (shape.length - 1) * 124;
    graphCanvas.height = 30 + Math.max(...shape) * 50;
    graphCanvas.style.maxWidth = `${graphCanvas.width}px`;
    $("layer-shape").textContent = ["x, y", ...hidden, "output"].join(" → ");
    batchRandom = randomGenerator(469);
    step = 0;
    history = [];
    generate();
    draw();
  }

  function play() {
    timer = setInterval(() => advance(20), 120);
    $("play").textContent = "Pause";
  }

  function restart() {
    const wasPlaying = timer !== undefined;
    reset();
    if (wasPlaying) play();
  }

  $("play").onclick = () => { if (timer !== undefined) pause(); else play(); };
  $("layers").onchange = () => {
    renderWidthControls();
    restart();
  };
  $("objective").onchange = restart;
  $("step").onclick = () => { pause(); advance(1); };
  $("reset").onclick = reset;
  $("test").onchange = draw;
  $("discrete").onchange = draw;
  $("dataset").onchange = restart;
  for (const [id, suffix] of [["share", "%"], ["noise", "%"], ["batch", ""]]) {
    $(id).oninput = () => { $(id + "-value").textContent = $(id).value + suffix; };
    if (id !== "batch") $(id).onchange = restart;
  }
  $("regenerate").onclick = () => { seed++; restart(); };
  renderWidthControls();
  reset();
}

if (typeof document !== "undefined") startSimulation(id => document.getElementById(id));
if (typeof module !== "undefined") module.exports = { Network, objectives };
