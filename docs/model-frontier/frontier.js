import { aa } from './aa.js';
import { modelSize } from './model-size.js';

const $ = id => document.getElementById(id);
const unknown = 'Undisclosed in source';
const accessNames = ['Hosted proprietary','Open weights'];
const benchmarkNames = {aa:'Artificial Analysis Intelligence Index v5.0.2',lb:'LiveBench 2.0'};
const aaMethod = 'https://artificialanalysis.ai/methodology/intelligence-benchmarking';
const liveBench = 'https://livebench.ai/';
const latest = '2026-11-06';
const snapshot = '2026-12-11';
const fmt = (value, digits = 1) => value.toFixed(digits);
const isAA = () => $('benchmark').value === 'aa';

function add(parent, tag, text = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}
function a(parent,text,url) {
  try {
    const target = new URL(url,location.href);
    if (['http:','https:'].includes(target.protocol) && url) {
      const anchor = add(parent,'a',text);
      anchor.href = target.href;
      return anchor;
    }
  } catch { /* Display invalid source URLs as text. */ }
  return add(parent,'span',text);
}
function fill(select, entries, value) {
  select.replaceChildren(...entries.map(([key,label]) => new Option(label,key)));
  if (entries.some(([key]) => key === value)) select.value = value;
}
async function json(path) {
  const response = await fetch(path);
  if (!response.ok) throw Error(path + ': ' + response.status);
  return response.json();
}

let dates;
let live;
let releases;
let timer;
let leaders;
let page = 0;
const pageSize = 16;
const fixedModels = new Set();
const activeEdition = () => live.releases[$('edition').value];
const selectedSuite = () => $('suite').value;

function liveScore(scores, categories, suite) {
  const selected = suite === 'Overall' ? Object.values(categories) : [categories[suite]];
  const values = selected.map(({keys,weight}) => {
    const valid = keys.map(key=>scores[key]).filter(Number.isFinite);
    if (!valid.length || (suite === 'Overall' && valid.length !== keys.length)) return null;
    return [valid.reduce((sum,x)=>sum+x,0) / valid.length,weight];
  });
  if (values.includes(null)) return null;
  return values.reduce((sum,[score,weight])=>sum + score * weight,0) / values.reduce((sum,[,weight])=>sum+weight,0);
}
function currentModels() {
  if (isAA()) return aa;
  const release = activeEdition();
  const restrict = $('cohort').value === 'fixed';
  return Object.entries(release.scores).filter(([id])=>!restrict || fixedModels.has(id)).map(([id,scores])=>{
    const [name,developer,access,effort,version,source] = live.models[id];
    return {id,name,developer,access,effort,version,source,scores,score:liveScore(scores,release.categories,selectedSuite())};
  });
}
function ranked(models, access) {
  return models.filter(model=>model.access === access && Number.isFinite(model.score)).sort((a,b)=>b.score-a.score);
}
function bar(parent, access, model) {
  const row = add(parent,'div');
  row.className = 'barrow';
  const label = add(row,'div');
  label.className = 'barlabel';
  add(label,'span', access + (model ? ' · ' + model.name : ' · No eligible score'));
  if (!model) return;
  add(label,'b',fmt(model.score));
  const track = add(row,'div');
  track.className = 'track';
  track.setAttribute('aria-hidden','true');
  const meter = add(track,'span');
  meter.className = access === accessNames[1] ? 'open' : 'hosted';
  meter.style.setProperty('--value',model.score+'%');
}
function describeGap(hosted,open) {
  const gap = hosted - open;
  if (Math.abs(gap) < 0.05) return 'Both access groups tie to one decimal place.';
  const label = gap > 0 ? accessNames[0] : accessNames[1];
  return `${label} leads by ${fmt(Math.abs(gap))} points.`;
}
function scenario() {
  const [hosted,open] = leaders;
  const extra = Number($('increase').value);
  const output = $('scenario-result');
  if (!hosted || !open) {
    output.textContent = 'Both access groups need a score for this scenario.';
    $('scenario-bar').style.removeProperty('--value');
    return;
  }
  const revised = Math.min(100,open.score+extra);
  output.textContent = `Illustrative open-weight score: ${fmt(revised)} (+${extra} requested, capped at 100). ${describeGap(hosted.score,revised)}`;
  $('scenario-bar').style.setProperty('--value',revised+'%');
}
function refresh({preserve = true} = {}) {
  const aaMode = isAA();
  ['edition-label','suite-label','replay-controls'].forEach(id=>{ $(id).hidden = aaMode; });
  if (!aaMode) {
    fill($('suite'),['Overall', ...Object.keys(activeEdition().categories)].map(x=>[x,x]),$('suite').value);
  }
  const models = currentModels();
  const groups = accessNames.map(access=>ranked(models,access));
  leaders = groups.map(group=>group[0]);
  $('bars').replaceChildren();
  accessNames.forEach((access,i)=>bar($('bars'),access,leaders[i]));
  $('gap').textContent = leaders.every(Boolean) ? describeGap(leaders[0].score,leaders[1].score) : 'A gap requires a published score on both sides.';
  $('benchmark-note').textContent = aaMode
    ? 'Index v5.0.2 · 11 December 2026 snapshot. Selected models include both leaders identified by Artificial Analysis. Index points use a composite methodology.'
    : `Edition ${$('edition').value} · Scores out of 100 · ${groups[0].length} hosted and ${groups[1].length} open-weight eligible models. Edition dates identify the workload release; the publisher can add later runs.`;
  const links = $('frontier-links');
  links.replaceChildren();
  if (aaMode) {
    a(links,'Official comparison', 'https://artificialanalysis.ai/models');
    a(links,'Benchmark methodology', aaMethod);
    const dataset = a(links,'Download benchmark snapshot', 'aa.js');
    dataset.download = 'artificial-analysis-snapshot.js';
  } else {
    a(links,'LiveBench leaderboard',liveBench);
    a(links,'Edition scores',activeEdition().source);
    a(links,'Edition suite manifest',activeEdition().metadata);
    if ($('edition').value === latest) a(links,'Task counts and token use','https://livebench.ai/data/20261106/cost.csv');
  }
  const selections = models.sort((a,b)=>a.name.localeCompare(b.name)).map(model=>[model.id,model.name+' · '+model.access]);
  ['model-a','model-b'].forEach((id,i)=>{
    const previous = preserve && selections.some(([key])=>key === $(id).value) ? $(id).value : leaders[i]?.id;
    fill($(id),selections,previous);
  });
  scenario();
  compare();
}
function modelPair() {
  const models = currentModels();
  return ['model-a','model-b'].map(id=>models.find(model=>model.id === $(id).value));
}
const numberOrUnknown = (n, suffix, digits = 0) => Number.isFinite(n) ? n.toFixed(digits) + suffix : unknown;
function compare() {
  const pair = modelPair();
  const table = $('matrix');
  table.replaceChildren();
  table.createCaption().textContent = isAA() ? 'Intelligence Index and serving data' : 'LiveBench scores and run metadata';
  if (pair.some(model=>!model)) return;
  const header = table.createTHead().insertRow();
  add(header,'th','Field').scope = 'col';
  pair.forEach(model=>{ add(header,'th',model.name).scope = 'col'; });
  const body = table.createTBody();
  const fields = [
    ['Selected score',model=>Number.isFinite(model.score) ? fmt(model.score) : 'No score reported'],
    ['Access',model=>model.access],
    ['Total model parameters',model=>modelSize(model.id)?.[0] ?? 'Not publicly disclosed'],
    ['Active parameters at inference',model=>modelSize(model.id)?.[1] ?? 'Not publicly disclosed'],
    ['Evaluator’s model ID',model=>model.id],
    ['Revision',model=>model.version || unknown],
    ['Reasoning effort',model=>model.effort || unknown],
    ['Host / endpoint',model=>isAA() ? ({'Qwen4 35B A3B':'Alibaba Cloud','Kimi K3.1 Pro':'Kimi API','Claude Fable 5.2':'Anthropic API','GPT-6.2 Astra':'OpenAI API','Gemini 4 Neon':'Google API','MiniMax M4':'MiniMax API','DeepSeek V4.1 Flash 1017':'DeepSeek API'}[model.name] || unknown) : unknown],
    ['Region, hardware and precision',()=>unknown],
    ['Run date',()=>unknown],
    ['Snapshot checked',()=>snapshot]
  ];
  if (isAA()) {
    fields.push(['Dataset / split',()=> 'v5.0.2 · nine evaluation sets; see methodology for held-out subsets'],
      ['Prompting and temperature',()=> 'Zero-shot where specified; usual temperature 0.6 for reasoning models, with provider and task exceptions'],
      ['Output budget',()=> 'Model-specific cap in benchmark methodology'],
      ['Reported output tokens per task',model=>model.output],
      ['Cost per Index task',model=>'$'+fmt(model.cost,2)],
      ['Mean time per Index task',model=>fmt(model.minutes)+' min']);
  } else {
    const release = activeEdition();
    const suite = release.categories[selectedSuite()];
    const detail = model => suite?.keys.length === 1 ? release.details?.[model.id]?.[suite.keys[0]] : null;
    fields.push(['Dataset edition',()=>$('edition').value],
      ['Task / split',()=>selectedSuite() === 'Overall' ? 'All published evaluation suites; see below' : selectedSuite()+' evaluation suite'],
      ['Suite task count',model=>numberOrUnknown(detail(model)?.[0],'')],
      ['Reported mean output tokens, selected suite',model=>numberOrUnknown(detail(model)?.[1],' tokens')],
      ['Configured output cap and sampling',()=>unknown]);
    Object.entries(release.categories).forEach(([label,{weight}])=>fields.push([`${label} (${weight}× in Overall)`,model=>{
      const value = liveScore(model.scores,release.categories,label);
      return Number.isFinite(value) ? fmt(value) : 'No score reported';
    }]));
  }
  fields.forEach(([label,value])=>{
    const row = body.insertRow();
    add(row,'th',label).scope = 'row';
    pair.forEach(model=>add(row,'td',value(model)));
  });
  const row = body.insertRow();
  add(row,'th','Source').scope='row';
  pair.forEach(model=>{
    const cell = add(row,'td');
    a(cell,isAA() ? 'Evaluator’s model report' : 'Published results',isAA() ? model.source : activeEdition().source);
    const sizeSource = modelSize(model.id)?.[2];
    if (sizeSource) {
      cell.append(' · ');
      a(cell,'Parameter specification',sizeSource);
    }
    if (!isAA() && model.source && model.source !== sizeSource) {
      cell.append(' · ');
      a(cell,model.access === accessNames[1] ? 'Weights and licence' : 'Provider documentation',model.source);
    }
  });
  const [first,second] = pair;
  const delta = Number.isFinite(first.score) && Number.isFinite(second.score)
    ? Math.abs(first.score-second.score)<0.05 ? 'Selected scores tie to one decimal place.'
      : `${first.score>second.score ? first.name : second.name} leads by ${fmt(Math.abs(first.score-second.score))} points on this selection.`
    : 'A score difference requires two published results.';
  $('comparison-note').textContent = delta + (isAA()
    ? ' Serving and output figures describe the evaluator’s workload and reported endpoints. They can change with the host and request mix.'
    : ' Choose a specific suite in the Frontier to see available task and output counts. The source publishes run settings only in part.');
}
function stopReplay() {
  window.clearInterval(timer);
  timer = undefined;
  $('play').textContent = 'Replay editions';
}
function startReplay() {
  if (timer) return stopReplay();
  let index = 0;
  const advance = () => {
    $('edition').value = dates[index++];
    refresh({preserve:false});
    if (index === dates.length) stopReplay();
  };
  $('play').textContent = 'Pause replay';
  advance();
  timer = window.setInterval(advance,1600);
}
function drawYearCounts(items) {
  const counts = new Map();
  items.forEach(([date,,,access])=>{
    const year = date.slice(0,4);
    if (!counts.has(year)) counts.set(year,[0,0]);
    counts.get(year)[Number(access.startsWith('Open'))]++;
  });
  const panel = $('years');
  panel.replaceChildren();
  const maximum = Math.max(1,...Array.from(counts.values(),([hosted,open])=>hosted+open));
  [...counts].forEach(([year,[hosted,open]])=>{
    const dto = add(panel,'div');
    dto.className='year';
    add(dto,'span',year);
    const segments = add(dto,'span');
    segments.setAttribute('role','img');
    segments.setAttribute('aria-label',`${year}: ${hosted} hosted, ${open} open-weight records`);
    segments.title = segments.getAttribute('aria-label');
    [hosted,open].forEach((count,index)=>{
      const segment = add(segments,'i');
      segment.className = index ? 'open' : 'hosted';
      segment.style.setProperty('--value', 100*count/maximum+'%');
    });
  });
}
function drawTimeline() {
  const query = $('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filter = $('access').value;
  const year = $('start').value;
  const domain = $('domain').value;
  const items = releases.filter(([date,name,developer,access,domains])=>{
    const group = access.startsWith('Open') ? 'open' : 'hosted';
    return date.slice(0,4) >= year && (!filter || filter === group) &&
      (!domain || domains.split(',').map(x=>x.trim()).includes(domain)) &&
      query.every(part=>[name,developer,domains,access].join(' ').toLowerCase().includes(part));
  });
  const body = $('release-rows');
  body.replaceChildren();
  items.slice(page*pageSize,(page+1)*pageSize).forEach(([date,name,developer,access,domains,href,source])=>{
    const row = body.insertRow();
    add(row,'td',date);
    const model = add(row,'th');
    model.scope = 'row';
    a(model,name,href || 'https://epoch.ai/data/ai-models');
    add(row,'td',developer || 'Unspecified');
    add(row,'td',access);
    add(row,'td',domains || 'Unspecified');
    if (source === 'Supplement') model.append(' · supplement');
  });
  $('release-count').textContent = items.length
    ? `${items.length} matching releases · Showing ${page*pageSize+1}–${Math.min((page+1)*pageSize,items.length)}`
    : 'No releases match the selected filters.';
  $('previous').disabled = page === 0;
  $('next').disabled = (page+1)*pageSize >= items.length;
  drawYearCounts(items);
}

const fields = [
  ['benchmark','Benchmark and version'],['dataset','Dataset and revision'],['split','Evaluation split and task manifest'],
  ['prompts','Prompt, tools and harness revision'],['metric','Metric, evaluator and scoring version'],
  ['model_a','Model A as reported'],['model_b','Model B as reported'],
  ['revision_a','Model A exact deployment ID / checkpoint hash'],['revision_b','Model B exact deployment ID / checkpoint hash'],
  ['configuration','Effort, temperature, top-p, seed and quantisation'],
  ['server','Hosts, API tiers, regions and hardware'],
  ['lengths','Input lengths, max output and observed output'],
  ['budget','Concurrency, timeouts, retries and time / cost budget'],
  ['run_date','Run date or date range'],['repeats','Repeat count and uncertainty'],
  ['eligibility','Missing values, refusals and timeouts'],['source','Result / artefact URL']
];
function initProtocol() {
  fields.forEach(([key,label])=>{
    const parent = add($('protocol-fields'),'label',label);
    const input = add(parent,'input');
    input.name = key;
    input.maxLength = 800;
  });
  $('protocol-form').addEventListener('submit',event=>{
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const record = Object.fromEntries(fields.map(([key])=>[key,String(form.get(key) || '').trim() || null]));
    if (!Object.values(record).some(Boolean)) {
      $('protocol-status').textContent = 'Add run details or load the current comparison before downloading.';
      return;
    }
    const uri = URL.createObjectURL(new Blob([JSON.stringify({schema:1,...record},null,2)+'\n'],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = uri;
    link.download = 'model-evaluation-record.json';
    link.click();
    window.setTimeout(()=>URL.revokeObjectURL(uri),1000);
    $('protocol-status').textContent = 'Run record ready. Unfilled fields are recorded as null.';
  });
}
initProtocol();
function prefill() {
  const form = $('protocol-form').elements;
  const [first,second] = modelPair();
  const defaults = {
    benchmark:benchmarkNames[$('benchmark').value],
    dataset:isAA() ? 'Artificial Analysis Intelligence Index v5.0.2' : 'LiveBench edition '+$('edition').value,
    split:isAA() ? 'See suite-specific test sets in methodology' : selectedSuite(),
    metric:isAA() ? 'Intelligence Index (composite points)' : 'Suite mean or complete-suite weighted mean (0–100)',
    model_a:first.id,
    model_b:second.id,
    configuration:`Published effort · A: ${first.effort||unknown}; B: ${second.effort||unknown}`,
    source:isAA() ? 'https://artificialanalysis.ai/models' : activeEdition().source
  };
  Object.entries(defaults).forEach(([key,value])=>{ if (!form.namedItem(key).value) form.namedItem(key).value = value; });
  $('protocol-status').textContent = 'Filled empty fields from the published comparison. Confirm the remaining settings for your own run.';
  form.namedItem('benchmark').focus();
}
async function init() {
  [live,releases] = await Promise.all([json('livebench.json'),json('releases.json')]);
  dates = Object.keys(live.releases);
  Object.keys(live.models).filter(id=>dates.every(date=>live.releases[date].scores[id])).forEach(id=>fixedModels.add(id));
  fill($('edition'),dates.map(date=>[date,date]),latest);
  ['benchmark','edition','cohort','suite'].forEach(id=>$(id).addEventListener('change',()=>{
    stopReplay();
    refresh({preserve:id==='cohort' || id==='suite'});
  }));
  ['model-a','model-b'].forEach(id=>$(id).addEventListener('change',compare));
  $('play').addEventListener('click',startReplay);
  $('increase').addEventListener('input',scenario);
  $('copy-setup').addEventListener('click',prefill);
  fill($('start'),[['','All years'],...[...new Set(releases.map(([date])=>date.slice(0,4)))].map(x=>[x,x])],'');
  const domains = [...new Set(releases.flatMap(row=>row[4].split(',').map(x=>x.trim()).filter(Boolean)))].sort();
  fill($('domain'),[['','All domains'],...domains.map(x=>[x,x])],'');
  ['search','access','start','domain'].forEach(id=>$(id).addEventListener('input',()=>{page=0;drawTimeline();}));
  $('previous').addEventListener('click',()=>{page--;drawTimeline();});
  $('next').addEventListener('click',()=>{page++;drawTimeline();});
  refresh({preserve:false});
  drawTimeline();
  ['frontier-panel','comparison','timeline-panel'].forEach(id=>{ $(id).hidden=false; });
}
init().catch(error=>{
  console.error(error);
  $('load-error').textContent = 'The benchmark datasets could not load. Reload the page or open the sources in the benchmark guide.';
  $('load-error').hidden=false;
});
