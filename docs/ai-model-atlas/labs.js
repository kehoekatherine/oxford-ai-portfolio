const fixed = x => Number(x).toFixed(2);
const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const sigmoid = x => 1 / (1 + Math.exp(-x));

function fitLine(points) {
  const x = average(points.map(p => p[0]));
  const y = average(points.map(p => p[1]));
  const slope = average(points.map(p => (p[0] - x) * (p[1] - y))) /
    average(points.map(p => (p[0] - x) ** 2));
  return [y - slope * x, slope];
}

function classify(scores, threshold) {
  const counts = {TP: 0, FP: 0, FN: 0, TN: 0};
  scores.forEach(([score, positive]) => {
    const prediction = sigmoid(score) >= threshold;
    counts[prediction ? (positive ? 'TP' : 'FP') : (positive ? 'FN' : 'TN')]++;
  });
  return counts;
}

function crossCorrelate(image, kernel) {
  return image.slice(1).map((row, i) => row.slice(1).map((_, j) =>
    kernel.reduce((total, weights, u) =>
      total + weights.reduce((sum, weight, v) => sum + weight * image[i + u][j + v], 0), 0)
  ));
}

const clusterPoints = [[1,1],[1,2],[2,1],[2,3],[3,2],[2,6],[3,7],[4,6],[4,8],[6,3],[7,2],[7,4],[8,3]];
const distance = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
function clusterStep(points, centres) {
  const assignment = points.map(point => centres.reduce((best, centre, index) =>
    distance(point, centre) < distance(point, centres[best]) ? index : best, 0));
  return centres.map((centre, index) => {
    const members = points.filter((_, i) => assignment[i] === index);
    return members.length ? [0, 1].map(axis => average(members.map(p => p[axis]))) : centre;
  });
}

function qTarget(reward, gamma, next) {
  return reward + gamma * Math.max(...next);
}

function plots(host, config) {
  const figure = document.createElement('figure');
  figure.className = 'figure';
  const canvas = document.createElement('canvas');
  canvas.width = 624;
  canvas.height = 300;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', config.summary);
  const ctx = canvas.getContext('2d');
  const [xMin, xMax, yMin, yMax] = config.range;
  const x = n => 55 + (n - xMin) / (xMax - xMin) * 543;
  const y = n => 245 - (n - yMin) / (yMax - yMin) * 213;
  ctx.font = '16px system-ui';
  ctx.fillStyle = '#192d28';
  ctx.strokeStyle = '#b5c3bb';
  for (let i = 0; i <= 4; i++) {
    const p = xMin + (xMax - xMin) * i / 4;
    const q = yMin + (yMax - yMin) * i / 4;
    ctx.beginPath();
    ctx.moveTo(x(p), 32);
    ctx.lineTo(x(p), 245);
    ctx.moveTo(55, y(q));
    ctx.lineTo(598, y(q));
    ctx.stroke();
    ctx.fillText(Number(p.toFixed(1)), x(p) - 10, 266);
    ctx.fillText(Number(q.toFixed(1)), 8, y(q) + 4);
  }
  ctx.fillText(config.axes[0], 55, 22);
  ctx.fillText(config.axes[1], 290, 290);
  ctx.save();
  ctx.beginPath();
  ctx.rect(54, 30, 546, 217);
  ctx.clip();
  const palette = ['#195e4a','#174d96','#a53d29','#672c83'];
  config.series.forEach(({points, dots, colour}, index) => {
    ctx.fillStyle = ctx.strokeStyle = palette[colour ?? index % palette.length];
    ctx.lineWidth = 3;
    if (dots) {
      points.forEach(([a,b]) => {
        ctx.beginPath();
        ctx.arc(x(a), y(b), dots, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.beginPath();
      points.forEach(([a,b], i) => i ? ctx.lineTo(x(a), y(b)) : ctx.moveTo(x(a), y(b)));
      ctx.stroke();
    }
  });
  ctx.restore();
  const caption = document.createElement('figcaption');
  caption.textContent = config.summary;
  figure.append(canvas, caption);
  host.append(figure);
}

function gridTable(container, caption, values) {
  const table = document.createElement('table');
  table.className = 'mini-table';
  table.createCaption().textContent = caption;
  values.forEach(valuesInRow => {
    const row = table.insertRow();
    valuesInRow.forEach(value => { row.insertCell().textContent = fixed(value); });
  });
  container.append(table);
}

const sample = (min, max, f, n = 60) => Array.from({length: n + 1}, (_, i) => {
  const x = min + (max - min) * i / n;
  return [x, f(x)];
});

const labs = {
  regression: ['Linear regression', 'Adjust the last observation vertically and watch the ordinary least squares fit update.', [
    ['Last observation', -2, 10, 0.1, 7]
  ], ([last], out) => {
    const points = [[0,1],[1,2],[2,2],[3,5],[4,last]];
    const [intercept, slope] = fitLine(points);
    const predict = x => intercept + slope * x;
    const rmse = Math.sqrt(average(points.map(([x,y]) => (predict(x) - y) ** 2)));
    plots(out, {range: [0,4,-4,12], axes: ['Target','Input x'], series: [{points: sample(0,4,predict)},{points,dots:5}],
      summary: `Fitted line ŷ = ${fixed(intercept)} + (${fixed(slope)})x. Training RMSE = ${fixed(rmse)}. Blue dots are observations. Green is the fitted prediction.`});
  }],
  classification: ['Logistic threshold', 'Move the threshold. The fitted probability curve stays fixed as classifications change.', [
    ['Probability threshold', 0.05, 0.95, 0.01, 0.5]
  ], ([threshold], out) => {
    const scores = [[-3,false],[-2,false],[-1,true],[-0.5,false],[0.5,true],[1,false],[2,true],[3,true]];
    const counts = classify(scores, threshold);
    plots(out, {range: [-4,4,0,1], axes: ['Probability','Logit'], series: [
      {points: sample(-4,4,sigmoid)}, {points: [[-4,threshold],[4,threshold]]},
      {points: scores.map(([x])=>[x,sigmoid(x)]),dots:4}
    ], summary: `At threshold ${fixed(threshold)}, true positives ${counts.TP}, false positives ${counts.FP}, false negatives ${counts.FN}, true negatives ${counts.TN}. The horizontal line is the decision threshold.`});
  }],
  neural: ['Neurons and layers', 'Adjust the first weight, depth and activation of a scalar network. Later layers use weight 1.2 and bias −0.2.', [
    ['First weight', -3, 3, 0.1, 1.5], ['Layers', 1, 6, 1, 3], ['Activation', ['ReLU','tanh','Sigmoid','Threshold']]
  ], ([weight, depth, activation], out) => {
    const functions = {ReLU: x => Math.max(0,x), tanh: Math.tanh, Sigmoid: sigmoid, Threshold: x => Number(x >= 0)};
    const values = [1];
    for (let i = 0; i < depth; i++) values.push(functions[activation](values.at(-1) * (i ? 1.2 : weight) - 0.2));
    plots(out, {range: [0,depth,-1,Math.max(2,...values) + 0.1], axes: ['Activation','Layer (0 = input)'],
      series: [{points: values.map((x,i)=>[i,x])}], summary: `Layer activations: ${values.map(fixed).join(' → ')}. Each layer consumes the previous layer’s output.`});
  }],
  convolution: ['Convolution filters', 'Slide a 2×2 kernel over a 4×4 synthetic image, with stride one and no padding.', [
    ['Filter', ['Vertical edge','Horizontal edge','Mean blur']], ['Bright-side intensity', 0, 9, 1, 6]
  ], ([name, bright], out) => {
    const image = [[1,1,bright,bright],[1,1,bright,bright],[1,1,bright,bright],[1,3,3,bright]];
    const kernels = {'Vertical edge': [[-1,1],[-1,1]], 'Horizontal edge': [[-1,-1],[1,1]], 'Mean blur': [[0.25,0.25],[0.25,0.25]]};
    gridTable(out, 'Input intensity', image);
    gridTable(out, 'Kernel weights', kernels[name]);
    gridTable(out, 'Output feature map', crossCorrelate(image, kernels[name]));
  }],
  optimisation: ['Gradient descent and backpropagation', 'For x = 2 and L = (wx)², backpropagation multiplies the output derivative 2wx by x. Each step subtracts η × 8w.', [
    ['Learning rate η', 0.01, 0.4, 0.01, 0.12], ['Steps', 1, 10, 1, 8]
  ], ([rate, steps], out) => {
    const loss = sample(0, steps, i => 4 * (2 * (1 - rate * 8) ** i) ** 2, steps);
    const peak = Math.max(...loss.map(p => p[1]));
    plots(out, {range: [0,steps,0,peak], axes: ['Loss','Step'], series: [{points: loss}],
      summary: `Loss starts at 16 and ends at ${fixed(loss.at(-1)[1])}. Initial chain-rule gradient = 16. Try a learning rate above 0.25 to see divergence.`});
  }],
  clustering: ['K-means centroids', 'Change k, move the first starting centroid or advance Lloyd iterations. Large markers show final centroids.', [
    ['Clusters k', 1, 4, 1, 3], ['Iterations', 0, 10, 1, 4], ['First centroid x', 0, 9, 0.1, 1]
  ], ([k, steps, first], out) => {
    let centres = [[first,1],[3,6],[7,3],[8,8]].slice(0,k);
    for (let i = 0; i < steps; i++) centres = clusterStep(clusterPoints, centres);
    const groups = centres.map(() => []);
    let error = 0;
    clusterPoints.forEach(point => {
      const distances = centres.map(c => distance(c, point));
      const closest = Math.min(...distances);
      groups[distances.indexOf(closest)].push(point);
      error += closest;
    });
    plots(out, {range: [0,9,0,9], axes: ['Feature 2','Feature 1'],
      series: centres.flatMap((centre, colour) => [{points:groups[colour],dots:4,colour},{points:[centre],dots:10,colour}]),
      summary: `Within-cluster squared error ${fixed(error)}. Centre and group sizes: ${centres.map((c,i)=>`(${c.map(fixed).join(', ')}) with ${groups[i].length} points`).join('; ')}.`});
  }],
  reinforcement: ['Gridworld Q-learning', 'Train from the upper-left square with exploratory actions. The lower-right goal pays +1, the trap pays −1, and each other step pays −0.04.', [
    ['Episodes', 0, 500, 10, 100], ['Discount γ', 0, 0.99, 0.01, 0.9], ['Exploration ε', 0.01, 1, 0.01, 0.25]
  ], ([episodes, gamma, epsilon], out) => {
    const qs = Array.from({length:16}, () => [0,0,0,0]);
    const moves = [[0,-1],[1,0],[0,1],[-1,0]];
    const arrows = ['↑','→','↓','←'];
    const names = ['up','right','down','left'];
    const optimal = state => qs[state].indexOf(Math.max(...qs[state]));
    let seed = 43;
    const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32);
    let goals = 0;
    for (let i = 0; i < episodes; i++) {
      let state = 0;
      for (let t = 0; t < 60; t++) {
        const a = random() < epsilon ? Math.floor(random() * 4) : optimal(state);
        const [dx,dy] = moves[a];
        const clamp = n => Math.min(3,Math.max(0,n));
        const next = clamp(state % 4 + dx) + 4 * clamp(Math.floor(state / 4) + dy);
        const terminal = next === 15 || next === 6;
        const reward = next === 15 ? 1 : next === 6 ? -1 : -0.04;
        qs[state][a] += 0.25 * (qTarget(reward, gamma, terminal ? [0] : qs[next]) - qs[state][a]);
        if (terminal) { goals += Number(next === 15); break; }
        state = next;
      }
    }
    const grid = document.createElement('div');
    grid.className = 'gridworld';
    qs.forEach((values, i) => {
      const square = document.createElement('span');
      square.className = i === 15 ? 'goal' : i === 6 ? 'trap' : '';
      const unseen = values.every(v => v === 0);
      square.textContent = i === 15 ? 'Goal' : i === 6 ? 'Trap' : unseen ? '·' : arrows[optimal(i)];
      square.setAttribute('aria-label', `Square ${i + 1}: ${i === 15 ? 'goal' : i === 6 ? 'trap' : unseen ? 'no learned preference' : names[optimal(i)]}`);
      grid.append(square);
    });
    out.append(grid);
    addText(out, 'p', `Goals reached in training: ${goals} of ${episodes} episodes. Start-state action values (up, right, down, left): ${qs[0].map(fixed).join(', ')}.`);
  }],
  attention: ['Token attention', 'Change one query’s score for a third token. The values attached to the three tokens are 2, 4 and 8.', [
    ['Third token score', -5, 5, 0.1, 0]
  ], ([score], out) => {
    const scores = [0,1,score].map(Math.exp);
    const sum = scores.reduce((a,b)=>a+b);
    const weights = scores.map(x=>x/sum);
    gridTable(out, 'Softmax weights for tokens 1–3', [weights]);
    addText(out, 'p', `Weighted output = ${fixed(weights.reduce((a,b,i)=>a+b*[2,4,8][i],0))}. High attention weight shows model routing in this calculation. It does not establish a causal explanation.`);
  }],
  margin: ['SVM margin and hinge loss', 'Move the margin coefficient for three signed scores. This illustrates hinge loss for a fixed boundary and does not fit an SVM.', [
    ['Score multiplier', 0.1, 4, 0.1, 1]
  ], ([scale], out) => {
    const scores = [-0.2,0.5,1.2].map(x=>x*scale);
    gridTable(out, 'Margin y·f(x) and corresponding hinge loss', [scores,scores.map(x=>Math.max(0,1-x))]);
    addText(out,'p','A negative margin means a misclassification. Margins between zero and one can be correctly classified and still contribute loss.');
  }],
  adversarial: ['GAN generator and discriminator', 'Treat the discriminator’s outputs for one real and one generated example as probabilities of being real.', [
    ['D(real)', 0.01, 0.99, 0.01, 0.8], ['D(fake)', 0.01, 0.99, 0.01, 0.25]
  ], ([real,fake], out) => addText(out,'p',`Original minimax payoff ${fixed(Math.log(real)+Math.log(1-fake))}. Common non-saturating generator loss −log D(fake) = ${fixed(-Math.log(fake))}. Raising D(fake) helps the generator on that objective.`)],
  diffusion: ['Diffusion and oracle denoising', 'Adjust how much signal is retained in a fixed noise example. The reverse curve uses the known noise to show the algebra of one idealised denoising step.', [
    ['Retained signal ā', 0.02, 1, 0.01, 0.6]
  ], ([signal], out) => {
    const clean = x => 0.6 * Math.sin(2*x);
    const noise = x => 0.25*Math.sin(11*x) + 0.4*Math.sin(19*x);
    const mixed = x => Math.sqrt(signal)*clean(x)+Math.sqrt(1-signal)*noise(x);
    const reverse = x => (mixed(x)-Math.sqrt(1-signal)*noise(x))/Math.sqrt(signal);
    plots(out, {range:[0,5,-1.25,1.25], axes:['Amplitude','Position'], series:[{points:sample(0,5,mixed,150)},{points:sample(0,5,reverse,150)}],
      summary: `At ā = ${fixed(signal)}, green is the mixed signal and blue is the oracle reconstruction. A trained diffusion model estimates what the oracle knows in this demo.`});
  }],
  retrieval: ['RAG retrieval and grounding', 'Try a query against three fictional policy excerpts. Ranking counts shared words. The answer is a quoted excerpt selected by this toy retriever.', [
    ['Query','travel refund']
  ], ([query], out) => {
    const docs = ['Travel refund requests require a receipt.', 'Equipment returns must be logged within 30 days.', 'Training expenses require manager approval.'];
    const words = value => new Set(value.toLowerCase().match(/[a-z]+/g) || []);
    const wanted = words(query);
    const ranked = docs.map((text, i) => [text, [...words(text)].filter(x=>wanted.has(x)).length, i+1]).sort((a,b)=>b[1]-a[1]);
    const [answer,score,source] = ranked[0];
    addText(out,'p', score ? `Selected excerpt [${source}]: “${answer}”` : 'No matching evidence. The demo abstains.');
    ranked.forEach(([text, matches, i]) => addText(out,'p',`[${i}] ${matches} matching words · ${text}`));
  }],
  failure: ['Tree depth and overfitting', 'Fit a one-dimensional regression tree to eight training observations and evaluate eight fixed, separate observations. Training labels contain synthetic noise.', [
    ['Maximum depth', 0, 6, 1, 1], ['Training noise', 0, 5, 0.1, 2.6]
  ], ([depth,noise], out) => {
    const train = Array.from({length:8}, (_,i)=>[i,0.55*i + noise * Math.sin(2.6*i)]);
    const holdout = train.map(([x])=>[x+0.4,0.55*(x+0.4)]);
    const fit = (rows, remaining) => {
      const predict = average(rows.map(p=>p[1]));
      if (!remaining || rows.length < 2) return () => predict;
      const splits = rows.slice(1).map((point,i)=>{
        const groups = [rows.slice(0,i+1),rows.slice(i+1)];
        const loss = groups.reduce((sum,group)=>{
          const mean = average(group.map(p=>p[1]));
          return sum + group.reduce((subtotal,p)=>subtotal+(p[1]-mean)**2,0);
        },0);
        return {groups,loss,cut:(point[0]+rows[i][0])/2};
      }).sort((a,b)=>a.loss-b.loss);
      const {groups,cut} = splits[0];
      const [left,right] = groups.map(group => fit(group,remaining-1));
      return x => x < cut ? left(x) : right(x);
    };
    const predict = fit(train,depth);
    const mse = rows => average(rows.map(([x,y])=>(predict(x)-y)**2));
    plots(out, {range:[0,8,-6,10], axes:['Target','Input x'],
      series:[{points:sample(0,8,predict,160)}, {points:train,dots:5},{points:holdout,dots:5}],
      summary:`Training MSE ${fixed(mse(train))}. Holdout MSE ${fixed(mse(holdout))}. Green is the tree prediction, blue is training data and rust is holdout. Increasing depth can fit noisy observations while raising holdout error.`});
  }]
};

function mountLab(key, host) {
  const [, prompt, settings, render] = labs[key];
  host.replaceChildren();
  addText(host, 'p', prompt);
  const controls = document.createElement('div');
  controls.className = 'controls';
  const result = document.createElement('div');
  result.setAttribute('aria-live','polite');
  const fields = settings.map(([name, min, max, step, value]) => {
    const label = addText(controls, 'label', name);
    if (Array.isArray(min)) {
      const select = document.createElement('select');
      min.forEach(choice => select.add(new Option(choice)));
      label.append(select);
      return {input:select};
    }
    const input = document.createElement('input');
    if (typeof min === 'string') {
      input.type = 'text';
      input.value = min;
      label.append(input);
      return {input};
    }
    Object.assign(input, {type:'range',min,max,step,value});
    const display = addText(label,'span',value);
    display.setAttribute('aria-hidden','true');
    label.append(input);
    return {input, display};
  });
  host.append(controls,result);
  const update = () => {
    result.replaceChildren();
    render(fields.map(({input,display}) => {
      if (display) display.textContent = input.value;
      return display ? input.valueAsNumber : input.value;
    }), result);
  };
  controls.addEventListener('input',update);
  update();
}

if (typeof module !== 'undefined') module.exports = {labs, fitLine, classify, crossCorrelate, clusterStep, qTarget};
