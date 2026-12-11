const $ = id => document.getElementById(id);
function addText(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}
function link(parent, text, href) {
  const anchor = addText(parent, 'a', text);
  anchor.href = href;
  return anchor;
}
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
const profiles = sections.flatMap(([family,type,metrics,reference,rows]) =>
  rows.trim().split('\n').map(line => {
    const [name,definition,flow,use,failure,scale,formula,lab,source] = line.split('|');
    return {name,id: 'model-' + slug(name),family,type,metrics,reference: source || reference,definition,flow,use,failure,scale,formula,lab};
  })
);
const byId = new Map(profiles.map(model => [model.id,model]));
function options(select, entries) {
  entries.forEach(([value,label]) => select.add(new Option(label,value)));
}
function list(parent, entries) {
  const dl = addText(parent,'dl','');
  entries.forEach(([term,description]) => {
    addText(dl,'dt',term);
    addText(dl,'dd',description);
  });
}
function reference(parent, key) {
  const [title,url] = readings[key];
  return link(addText(parent,'p',''),title,url);
}
function equation(parent, model) {
  const [formula,variables,example] = maths[model.formula];
  addText(parent,'code',formula).className = 'equation';
  list(parent,[['What the symbols mean',variables],['Worked example',example]]);
  if (model.lab) {
    const experiment = link(addText(parent,'p',''),labs[model.lab][0] + ' experiment','#simulate');
    experiment.addEventListener('click', () => {
      $('sim-choice').value = model.lab;
      loadLab();
    });
  }
}
function modelLink(parent, model) {
  return link(parent,model.name,'#' + model.id);
}
options($('type'), [...new Set(profiles.map(model=>model.type))].map(x=>[x,x]));
options($('family'), sections.map(([name])=>[name,name]));
const modelOptions = profiles.map(model=>[model.id,model.name]);

function drawLibrary() {
  const query = $('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const type = $('type').value;
  const family = $('family').value;
  const depth = Number($('depth').value);
  const open = new Set([...$('profiles').querySelectorAll('details[open]')].map(el=>el.id));
  const shown = profiles.filter(model => {
    const text = [model.name,model.family,model.type,model.definition,model.use,model.failure,model.metrics].join(' ').toLowerCase();
    return (!type || model.type === type) && (!family || model.family === family) && query.every(word=>text.includes(word));
  });
  $('count').textContent = shown.length ? `${shown.length} of ${profiles.length} profiles` : 'No matching profiles. Try a different search or clear a filter.';
  $('profiles').replaceChildren();
  shown.forEach(model => {
    const card = addText($('profiles'),'details','');
    card.className = 'profile';
    card.id = model.id;
    card.open = open.has(model.id);
    const summary = addText(card,'summary','');
    addText(summary,'span',model.name);
    addText(summary,'small',model.type + ' · ' + model.family);
    const body = addText(card,'div','');
    addText(body,'p',model.definition).className = 'definition';
    list(body,[['How it works',model.flow],['Example application',model.use],['Common failure',model.failure]]);
    const mathematical = addText(body,'details','');
    mathematical.open = depth >= 1;
    addText(mathematical,'summary','Formula and worked example');
    equation(mathematical,model);
    const advanced = addText(body,'details','');
    advanced.open = depth === 2;
    addText(advanced,'summary','Evaluation and production');
    list(advanced,[['Evaluation',model.metrics],['Efficiency and scaling',model.scale],
      ['Before deployment','Run the comparison against a simple baseline on representative data. Test the failure above on relevant data slices and define acceptance, monitoring and rollback criteria.']]);
    link(addText(advanced,'p',''),'Evaluation and evidence guide','#evidence');
    reference(body,model.reference);
    const related = profiles.filter(other=>other.id !== model.id && other.family === model.family).slice(0,3);
    const para = addText(body,'p','Related · ');
    related.forEach((other,i)=>{
      if (i) para.append(' · ');
      modelLink(para,other);
    });
  });
}
$('search').addEventListener('input',drawLibrary);
['type','family','depth'].forEach(id=>$(id).addEventListener('change',drawLibrary));
drawLibrary();
function openProfile() {
  const model = byId.get(location.hash.slice(1));
  if (!model) return;
  if (!$(model.id)) {
    ['search','type','family'].forEach(id=>{ $(id).value = ''; });
    drawLibrary();
  }
  const entry = $(model.id);
  entry.open = true;
  entry.querySelector('summary').focus({preventScroll:true});
  entry.scrollIntoView();
}
window.addEventListener('hashchange',openProfile);
document.addEventListener('click', event => {
  const target = event.target.closest('a');
  if (target?.hash === location.hash && byId.has(target.hash.slice(1))) openProfile();
});

const compare = ['Logistic regression','Random forest','Convolutional neural network (CNN)'].map((name,i) => {
  const label = addText($('compare-selects'),'label', 'Model ' + (i+1));
  const select = addText(label,'select','');
  options(select,modelOptions);
  select.value = 'model-' + slug(name);
  select.addEventListener('change', drawMatrix);
  return select;
});
function drawMatrix() {
  const table = $('matrix');
  table.tHead?.remove();
  Array.from(table.tBodies).forEach(body=>body.remove());
  const active = compare.map(select=>byId.get(select.value));
  const header = table.createTHead().insertRow();
  const heading = addText(header,'th','Dimension');
  heading.scope = 'col';
  active.forEach(model => {
    const cell = addText(header,'th','');
    cell.scope = 'col';
    modelLink(cell,model);
  });
  const body = table.createTBody();
  const dimensions = [['Type','type'],['Family','family'],['Function','definition'],['Information flow','flow'],['Application','use'],['Failure','failure'],['Scaling','scale'],['Evaluation','metrics']];
  dimensions.forEach(([name,key])=>{
    const row = body.insertRow();
    addText(row,'th',name).scope = 'row';
    active.forEach(model => addText(row,'td',model[key]));
  });
  const row = body.insertRow();
  addText(row,'th','Core equation').scope = 'row';
  active.forEach(model=>addText(row,'td',maths[model.formula][0]));
}
drawMatrix();
options($('math-model'),modelOptions);
$('math-model').value = 'model-logistic-regression';
function drawMath() {
  const selection = byId.get($('math-model').value);
  $('worked').replaceChildren();
  addText($('worked'),'h3',selection.name);
  equation($('worked'),selection);
}
$('math-model').addEventListener('change',drawMath);
drawMath();
options($('sim-choice'),Object.entries(labs).map(([key,[name]])=>[key,name]));
function loadLab() { mountLab($('sim-choice').value,$('experiment')); }
$('sim-choice').addEventListener('change',loadLab);
loadLab();

const failures = `
Overfitting|Excess flexibility memorises sample noise.|Training loss falls while holdout loss rises.|Use separate validation and test sets; simplify, regularise or stop earlier.|failure
Underfitting and high bias|The features or model cannot represent the signal.|Training and validation errors remain high.|Investigate residuals, improve features and compare against a more flexible model.|failure
High variance|Small data changes lead to different models.|Across resamples, predictions or metrics vary widely.|Use repeated validation, regularisation, bagging or more representative data.|failure
Vanishing gradients|Products of small derivatives flatten early-layer updates.|Early-layer gradient norms approach zero.|Inspect per-layer norms, use appropriate initialisation and consider residual connections.|optimisation
Exploding gradients|Large repeated derivatives produce extreme updates.|Gradient norms spike and loss becomes unstable.|Inspect gradient norms, reduce step sizes and consider gradient clipping.|optimisation
Hallucinations|A generative system makes unsupported statements.|Evidence review finds unverifiable claims or citations.|Require source-grounded answers, test abstention and route uncertain cases to review.|retrieval
Mode collapse|A generator produces too narrow a subset of outputs.|Samples look similar despite varied latent inputs.|Measure diversity and coverage alongside fidelity; tune the training objective.|adversarial
Data drift|The distribution of inputs changes.|Compare feature distributions, missingness and representation by period.|Trace the collection change, collect recent labels and validate before retraining.
Concept drift|Input-to-target relationships change.|With recent labels, check error and calibration over time.|Re-estimate relationships and validate a replacement against a recent holdout.
Catastrophic forgetting|New training overwrites earlier skills.|Old task performance falls after an update.|Compare across all retained tasks; test replay or constrained updates.
Cold start|A new item, user or location has little history.|Error and fallback use rise for new entities.|Use contextual features, hierarchical estimates or safe defaults.
Adversarial vulnerability|Manipulated inputs can lead to incorrect outputs.|Performance falls on an approved robustness test set.|Use input validation, calibrated rejection and independent defensive evaluation.
Error propagation|Errors in an upstream step corrupt downstream results.|Trace end-to-end failures and compare against runs with verified intermediate inputs.|Add validation at stage boundaries and failure-aware fallbacks.|retrieval
Context limitations|Relevant facts are missing, displaced or hard to retrieve.|Quality falls as evidence moves through long or noisy inputs.|Check evidence recall by position and use selective retrieval.
Reasoning failures|Individual steps or conclusions violate task constraints.|Independent checks find violated invariants.|Use verifiable intermediate outputs and deterministic checks where suitable.
Spurious correlations|A proxy feature predicts labels in training without stable causal relevance.|Error jumps when proxy distributions change.|Run slice and intervention-style tests; remove or constrain suspect features.
Out-of-distribution failure|Inputs fall outside the training distribution.|Low coverage and high error on novel cases.|Detect unsupported inputs, abstain and expand evaluation coverage.
Reward hacking|A proxy reward improves while the intended outcome deteriorates.|Compare reward against an independent outcome metric.|Redesign rewards, constrain actions and review trajectories.|reinforcement
Non-determinism|Sampling or runtime variability changes results.|Repeated trials under recorded settings produce different outputs.|Log seeds and versions, evaluate variance and use verification for critical outputs.
Confidence miscalibration|Probabilities fail to match observed frequencies.|A reliability diagram deviates from the diagonal.|Calibrate on held-out data; monitor calibration on deployment slices.|classification
Data leakage|Training uses information unavailable at decision time.|Validation optimism disappears on a time-based or grouped split.|Split first, fit transforms within folds and audit feature timestamps.|failure
\n`.trim().split('\n').map(line=>line.split('|'));
options($('failure-choice'),failures.map(([name],i)=>[i,name]));
function showFailure() {
  const [name,cause,detect,mitigate,lab] = failures[Number($('failure-choice').value)];
  const panel = $('failure-card');
  panel.replaceChildren();
  addText(panel,'h3',name);
  list(panel,[['Cause',cause],['What to look for',detect],['Prevention and mitigation',mitigate]]);
  if (lab) {
    const target = addText(panel,'div','');
    mountLab(lab,target);
  }
}
$('failure-choice').addEventListener('change',showFailure);
showFailure();

const tasks = {
  classify: [['Logistic regression','Decision tree','Gradient boosting'],'Compare against a majority or simple rules baseline. Report PR-AUC, calibration and threshold-specific error.'],
  numeric: [['Linear regression','Ridge regression','Gradient boosting'],'Compare against a median baseline using MAE and error by segment. Validate any extrapolation separately.'],
  forecast: [['Exponential smoothing','ARIMA','Temporal Fusion Transformer (TFT)'],'Compare with seasonal naïve forecasts in rolling-origin validation and report error by horizon.'],
  group: [['Hierarchical clustering','K-means','Gaussian mixture model (GMM)'],'Evaluate stability across samples and distance choices. Ask domain users whether groups support decisions.'],
  vision: [['Convolutional neural network (CNN)','Transfer learning','Vision transformer (ViT)'],'Split by acquisition source and evaluate class-specific errors and image quality slices.'],
  documents: [['Knowledge graph','Retrieval-augmented generation (RAG)','Retrieval-augmented generation (RAG)'],'Compare against search or extractive lookup. Measure retrieval recall, claim support, abstention and response latency.'],
  control: [['Rule-based system','Q-learning','Proximal policy optimisation (PPO)'],'Start with a heuristic policy in simulation. Measure return, rollout count and constraint violations across seeds.']
};
function selectModel() {
  const task = $('task').value;
  const signal = $('signal').value;
  const priority = $('priority').selectedIndex;
  const [choices,evaluation] = tasks[task];
  const target = $('recommendations');
  target.replaceChildren();
  if (signal === 'none') {
    addText(target,'p','Start with process rules and define a collection plan. Choose a model after identifying the target, representative inputs and a test set.');
    return;
  }
  if (signal === 'unlabelled' && ['classify','numeric','vision'].includes(task)) {
    addText(target,'p','This task needs target examples for reliable validation. Consider self-supervised pretraining or an existing representation, then label a representative evaluation set before comparing predictors.');
    modelLink(target,byId.get('model-self-supervised-learning'));
    return;
  }
  let name = choices[priority];
  if (signal === 'scarce' && task === 'vision') name = 'Transfer learning';
  if (signal === 'scarce' && task === 'classify') name = 'Semi-supervised learning';
  if (signal === 'scarce' && task === 'numeric') name = 'Ridge regression';
  addText(target,'h3','Candidate to evaluate');
  modelLink(target,byId.get('model-' + slug(name)));
  addText(target,'p',evaluation);
  if (task === 'control') addText(target,'p','Control requires outcomes or rewards from logged interactions or a simulator. Unlabelled observations alone cannot establish a policy’s impact.');
  if (task === 'documents') addText(target,'p','Use an approved document collection and create a reviewed set of questions with supporting evidence.');
  if (task === 'forecast') addText(target,'p','For forecasting, the observed historical series supplies its own training targets.');
  const alternative = choices.find(choice=>choice !== name);
  if (alternative) modelLink(addText(target,'p','Comparison candidate · '),byId.get('model-' + slug(alternative)));
}
['task','signal','priority'].forEach(id=>$(id).addEventListener('change',selectModel));
selectModel();

const framework = `
Identity and origins|Record family, paradigm, task, assumptions and source publication. Separate reproducible historical evidence from analogy or inspiration.
Architecture|Map inputs, hidden representations, outputs, parameters, connectivity, memory and attention. Identify learned parameters and user-set hyperparameters.
Mathematics|Document the decision rule, objective, loss, activation, optimiser, update rule, regularisation and assumptions. Reproduce one numerical result.
Graph interpretation|A residual plot tests structure left in errors. Learning curves vary training size and validation curves vary a hyperparameter. A gap between training and validation can indicate high variance. ROC traces TPR against FPR; precision–recall is informative when positives are scarce. Calibration compares predicted probabilities to observed frequencies. Attention and feature importance need independent checks before causal claims.
Data requirements|Record input and output types, label availability, sample size, missingness and imbalance. Verify provenance, licences, augmentation and leakage controls.
Training process|Record seeds, preprocessing, epochs, batches, learning rate, convergence, adaptation method and retraining cadence. Evaluate zero-shot, few-shot and fine-tuning protocols separately.
Evaluation metrics|For classification consider accuracy, precision, recall, specificity, F1, ROC-AUC and PR-AUC. For regression use MAE, MSE, RMSE and R². For clustering inspect silhouette and stability. For text and media use task-appropriate measures such as perplexity, BLEU, ROUGE, WER, FID, groundedness and human preference. Agent evaluation needs verified task completion and failure rates.
Failures|Record cause, observable symptom, detection, operational impact and mitigation. Use the failure lab for controlled examples.
Scalability|Vary parameters, data, compute, context and simultaneous requests independently. Report parallelism, throughput, resource ceilings and diminishing returns.
Efficiency|Measure training and inference separately. Record time, memory, FLOPs where relevant, latency percentiles, time to first token, throughput and energy where measured. Test quantisation, pruning and distillation at matched quality.
Economics|Track data, annotation, compute, licences, maintenance and human review. Divide full run cost by verified successful tasks and compare against the manual baseline.
Capabilities|Evaluate mathematical, linguistic, spatial, musical, social and practical tasks with separate protocols. Test reasoning, memory, planning, adaptation and multimodal grounding explicitly.
Explainability|Compare intrinsic interpretation, local explanations and model-wide explanations. Validate that feature attribution, saliency or counterfactuals reflect changes in actual predictions.
Robustness|Test noise, outliers, novel sources, abstention and repeated-run stability. Define human intervention and graceful fallback.
Fairness and ethics|Measure performance by relevant groups with coverage and uncertainty. Review harms, intended use, transparency and responsibility for decisions.
Security and privacy|Map access, sensitive information, retention, and model and data provenance. Test defensive isolation and let authorised people review audit logs.
Applications|State user, workflow, decision, input and acceptable error. Validate that an offline gain improves the workflow.
Suitability|Compare simple baselines, input availability, latency, interpretability and risk. Use the business selector to form a shortlist.
Deployment|Record serving target, versions, interfaces, inference location, scaling and fallback. Test integration under production-like load.
Lifecycle|Version data and models. Monitor drift, error, cost and latency. Assign ownership, triggers, retraining and rollback.
Research evidence|Link exact papers, model cards, datasets, licences and reference implementations. Record what is independently reproducible.
Experimental design|Use untouched tests and group or time splits where appropriate. Record sample sizes, repeated trials, uncertainty and baseline parity.
Benchmark comparability|Pin dataset, split, task, model revision, settings, hardware, software, output length and date. Keep third-party results in their original protocol.
Human oversight|Define escalation thresholds, override rights, incident handling and how human feedback feeds validation.
Business impact|Track task success, intervention time and cost alongside model metrics. Predefine success criteria before piloting.
`.trim().split('\n').map(line=>line.split('|'));
$('framework').className = 'framework';
addText($('framework'),'p','The catalog describes model behaviour and expected trade-offs. Lab results are measured on toy examples. Published benchmarks use their own workload and measurement protocol.');
const measured = addText($('framework'),'p','Measured benchmark source · ');
link(measured,...readings.mlperf);
const portfolio = addText($('framework'),'p','Measured portfolio example. The pretrained L34 model achieved 90.2% finding accuracy (368/408) and 0.957 macro AUROC on 34 expert-labelled knee MRI exams. See the original evaluation for the protocol and limitations. ');
link(portfolio,'RSNA knee abnormality detection and expert labels','../rsna-knee-abnormality-detection/#gold58-results');
const extra = addText($('framework'),'p','Extended hands-on experiment · ');
link(extra,'Train a neural network on circle and XOR data','../neural-network-simulator/');
framework.forEach(([title,body])=>{
  const item = addText($('framework'),'details','');
  addText(item,'summary',title);
  addText(item,'p',body);
});
openProfile();
