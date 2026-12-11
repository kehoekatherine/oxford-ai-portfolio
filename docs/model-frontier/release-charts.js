import { series } from './intelligence-history.js';

const startOfDay = date => Date.parse(date + 'T00:00:00Z');
const day = 86400000;
const snapshot = '2026-12-11';
const displayDay = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const displayMonth = new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'});
const axisMonth = new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'});
const spans = {
  '4.0':['2022-11-01','2026-03-01'],
  '5.0.2':['2026-08-01',snapshot]
};
const groups = {
  access: [
    {key:'hosted',label:'Hosted proprietary',color:'#365688',test:model=>model.access==='hosted'},
    {key:'open',label:'Open weights',color:'#196552',test:model=>model.access==='open'}
  ],
  creator: [
    {key:'hosted',label:'Other hosted developers',color:'#365688',test:model=>model.developer!=='OpenAI' && model.access==='hosted'},
    {key:'openai',label:'OpenAI (all access types)',color:'#8e4b15',test:model=>model.developer==='OpenAI'}
  ]
};
const colors = [
  '#174b82','#a75414','#146858','#943653','#52419b','#006c85','#783e19',
  '#586d13','#a32d24','#80417d','#23704a','#615237','#005868','#38416c'
];
function element(parent,tag,text='') {
  const node = document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
}
function link(parent,text,url) { element(parent,'a',text).href=url; }
function modelTime(date) {
  if (date.length===10) return startOfDay(date);
  const [year,month] = date.split('-').map(Number);
  const first = Date.UTC(year,month-1,1);
  const last = Math.min(Date.UTC(year,month,1)-day,startOfDay(snapshot));
  return first+Math.floor((last-first)/(2*day))*day;
}
const historicalDate = date => date.length===10 ? displayDay.format(modelTime(date)) : displayMonth.format(modelTime(date));
const scoreText = model => (model.approximate ? '≈' : '')+model.score;
function describe(model) {
  const access = model.access==='open' ? 'Open weights' : 'Hosted proprietary';
  const available = model.weightsDate ? '; weights released '+historicalDate(model.weightsDate) : '';
  return `${model.name} · ${model.developer} · ${historicalDate(model.date)}${available} · ${access} · ${model.effort} · ${scoreText(model)} Index points`;
}
function axisDates(version, width) {
  if (version==='4.0') {
    return ['2022-11-30','2023-04-01','2024-01-01','2025-01-01','2026-01-01']
      .map((date,index)=>[startOfDay(date),String(2022+index)]);
  }
  return ['2026-08-01','2026-09-01','2026-10-01','2026-11-01','2026-12-01']
    .map(date=>[startOfDay(date),axisMonth.format(startOfDay(date))+(width>460 ? ' 2026' : '')]);
}
function makePlot(canvas, version, options) {
  const width=canvas.clientWidth;
  const height=canvas.clientHeight;
  if (!width || !height) return null;
  const ratio=window.devicePixelRatio||1;
  canvas.width=Math.round(width*ratio);
  canvas.height=Math.round(height*ratio);
  const ctx=canvas.getContext('2d');
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const left=width<430 ? 45 : 64;
  const right=width-25;
  const top=34;
  const bottom=height-47;
  const [from,to]=options?.range ?? spans[version].map(startOfDay);
  const [low,high]=options?.bounds ?? [0,70];
  const x=time=>left+(time-from)/(to-from)*(right-left);
  const y=score=>bottom-(score-low)/(high-low)*(bottom-top);
  ctx.fillStyle='#f5f7f4';
  ctx.fillRect(left,top,right-left,bottom-top);
  if (options?.shade && to>startOfDay('2010-01-01')) {
    const begin=x(Math.max(from,startOfDay('2010-01-01')));
    ctx.fillStyle='#e4eee7';
    ctx.fillRect(begin,top,right-begin,bottom-top);
  }
  ctx.font=`${width<430 ? 11 : 13}px system-ui`;
  ctx.fillStyle='#243d35';
  ctx.fillText(options?.title ?? 'Artificial Analysis Intelligence Index',left,19);
  ctx.strokeStyle='#cad5ce';
  const spacing=options?.tickSize ?? 10;
  for(let score=low;score<=high;score+=spacing) {
    ctx.beginPath(); ctx.moveTo(left,y(score)); ctx.lineTo(right,y(score)); ctx.stroke();
    ctx.textAlign='right'; ctx.fillText(options?.log ? `1e${score}` : String(score),left-8,y(score)+4);
  }
  (options ? explorerTicks(from,to,width) : axisDates(version,width)).forEach(([time,label])=>{
    ctx.beginPath(); ctx.moveTo(x(time),top); ctx.lineTo(x(time),bottom); ctx.stroke();
    ctx.textAlign='center'; ctx.fillText(label,x(time),bottom+17);
  });
  ctx.textAlign='center';
  ctx.fillText('Model release date', (left+right)/2,height-7);
  return {ctx,x,y,width,height,top,bottom,left,right,from,to};
}
function milestones(models, group, useWeightDate) {
  let record=-Infinity;
  return models.filter(group.test).map(model=>{
    const date=useWeightDate && model.weightsDate ? model.weightsDate : model.date;
    return {...model,time:modelTime(date),eventDate:date};
  }).sort((a,b)=>a.time-b.time || b.score-a.score).filter(model=>{
    if (model.score<=record) return false;
    record=model.score;
    return true;
  });
}
function line(plot,records,group) {
  if (!records.length) return;
  const {ctx,x,y,right}=plot;
  ctx.beginPath();
  ctx.strokeStyle=group.color;
  ctx.lineWidth=3;
  if (group.key==='open' || group.key==='openai') ctx.setLineDash([6,3]);
  ctx.moveTo(x(records[0].time),y(records[0].score));
  for (let i=1;i<records.length;i++) {
    ctx.lineTo(x(records[i].time),y(records[i-1].score));
    ctx.lineTo(x(records[i].time),y(records[i].score));
  }
  ctx.lineTo(right,y(records.at(-1).score));
  ctx.stroke();
  ctx.setLineDash([]);
}
function rowTable(table,headers,rows) {
  table.replaceChildren();
  const header=table.createTHead().insertRow();
  headers.forEach(title=>{ element(header,'th',title).scope='col'; });
  const body=table.createTBody();
  rows.forEach(({model,date,label})=>{
    const row=body.insertRow();
    element(row,'th',model.name).scope='row';
    element(row,'td',historicalDate(date));
    element(row,'td',label);
    element(row,'td',scoreText(model));
    link(element(row,'td'),'Source',model.source);
  });
}
function mountRace(section) {
  const field=key=>section.querySelector(`[data-field="${key}"]`);
  const output=key=>section.querySelector(`[data-output="${key}"]`);
  const canvas=section.querySelector('canvas');
  const markers=section.querySelector('.index-points');
  const version=()=>field('version').value;
  const readout=output('readout');
  let records=[];
  function paint(focusModel) {
    const plot=makePlot(canvas,version());
    if(!plot) return;
    const date=field('date');
    const start=startOfDay(spans[version()][0]);
    const time=start+Number(date.value)*day;
    records.forEach(({group,items})=>line(plot,items,group));
    const {ctx,x,y,top,bottom}=plot;
    ctx.strokeStyle='#5e6b64';ctx.setLineDash([3,4]);
    ctx.beginPath();ctx.moveTo(x(time),top);ctx.lineTo(x(time),bottom);ctx.stroke();ctx.setLineDash([]);
    markers.replaceChildren();
    records.forEach(({group,items})=>items.forEach(model=>{
      const button=element(markers,'button');
      button.type='button';button.className='index-point'+(model.access==='open' ? ' diamond' : '');
      button.title=describe(model);button.setAttribute('aria-label',button.title);
      button.style.setProperty('--point-x',`${100*x(model.time)/plot.width}%`);
      button.style.setProperty('--point-y',`${100*y(model.score)/plot.height}%`);
      button.style.setProperty('--point-color',group.color);
      button.addEventListener('click',()=>{date.value=(model.time-start)/day;paint(model);});
      if(model===focusModel) button.focus({preventScroll:true});
    }));
    date.setAttribute('aria-valuetext',displayDay.format(time));
    const current=records.map(({items})=>items.findLast(model=>model.time<=time));
    const parts=records.map(({group},i)=>group.label+': '+(current[i] ? current[i].name+' · '+scoreText(current[i]) : 'no plotted score yet'));
    const [first,second]=current;
    let gap='';
    if(first && second) {
      const delta=first.score-second.score;
      gap=delta===0 ? ' · Tie' : ` · ${records[delta>0 ? 0 : 1].group.label} leads by ${version()==='4.0' ? 'about ' : ''}${Math.abs(delta)} points`;
    }
    readout.textContent=displayDay.format(time)+' · '+parts.join(' | ')+gap;
  }
  function update(reset=false) {
    const mode=field('groups').value;
    const chosen=groups[mode];
    records=chosen.map(group=>({group,items:milestones(series[version()],group,mode==='access')}));
    const date=field('date');
    date.min=0;
    date.max=(startOfDay(spans[version()][1])-startOfDay(spans[version()][0]))/day;
    if(reset) date.value=date.max;
    const legend=output('legend');legend.replaceChildren();
    chosen.forEach(({label,color,key})=>{
      const entry=element(legend,'span');
      const swatch=element(entry,'i');
      swatch.style.setProperty('--point-color',color);
      if(key==='open') swatch.className='diamond';
      entry.append(label);
    });
    const events=records.flatMap(({group,items})=>items.map(model=>({model,label:group.label,date:model.eventDate})));
    events.sort((a,b)=>modelTime(a.date)-modelTime(b.date));
    rowTable(output('table'),['Record-setting model','Release or weight date','Group','Index points','Source'],events);
    const period=version()==='4.0' ? 'v4.0 · Selected historical releases and approximate scores.' :
      'v5.0.2 · Selected scored releases, checked 11 December 2026.';
    output('caption').textContent=period+' Step lines show running best scores among included models. Known later weights releases enter the open line when weights became public.';
    paint();
  }
  field('version').addEventListener('change',()=>update(true));
  field('groups').addEventListener('change',()=>update());
  field('date').addEventListener('input',()=>paint());
  new ResizeObserver(()=>paint()).observe(canvas.parentElement);
  update(true);
}
function explorerTicks(from,to,width) {
  const start=new Date(from);
  const end=new Date(to);
  const years=(to-from)/(365.25*day);
  const target=width<450 ? 4 : 7;
  if(years>=2) {
    const spacing=[1,2,5,10,20].find(step=>years/step<=target) ?? 20;
    const first=Math.ceil(start.getUTCFullYear()/spacing)*spacing;
    const times=[];
    for(let year=first;year<=end.getUTCFullYear();year+=spacing) {
      const time=Date.UTC(year,0,1);
      if(time>=from && time<=to) times.push([time,String(year)]);
    }
    return times;
  }
  const count=Math.min(target,Math.max(2,Math.floor((to-from)/(30*day))+1));
  return Array.from({length:count},(_,i)=>{
    const time=from+(to-from)*i/(count-1);
    return [time,years<0.25 ? displayDay.format(time).split(' ').slice(0,2).join(' ') : displayMonth.format(time)];
  });
}

const metricTitles = {
  index:'Artificial Analysis Intelligence Index',
  compute:'Training compute (FLOP)',
  parameters:'Model parameters'
};
const epoch = 'https://epoch.ai/data/ai-models';
const numberFormat = new Intl.NumberFormat('en-GB',{notation:'compact',maximumSignificantDigits:3});
function metricValue(model,metric) {
  if(metric==='index') return scoreText(model);
  if(metric==='compute') return model.compute.toExponential(2)+' FLOP';
  return numberFormat.format(model.parameters);
}
function mountExplorer(section) {
  const field=key=>section.querySelector(`[data-field="${key}"]`);
  const output=key=>section.querySelector(`[data-output="${key}"]`);
  const canvas=section.querySelector('canvas');
  const markers=section.querySelector('.index-points');
  const version=()=>field('version').value;
  const metric=()=>field('metric').value;
  let scaleData=[];
  let selected;
  let visible=[];
  let range;
  let plot;
  let tableView=false;
  let scaleLoading;
  const canShow=model=>metric()==='index' || model[metric()]!=null;

  async function loadScale() {
    if(scaleData.length) return;
    if(!scaleLoading) scaleLoading=fetch('epoch-model-scale.json').then(response=>{
      if(!response.ok) throw Error('Training-scale data unavailable');
      return response.json();
    }).then(rows=>{
      scaleData=rows.map(([name,developer,date,domain,classification,country,confidence,source,compute,parameters])=>({
        name,developer,date,domain,country,confidence,source:source||epoch,
        access:classification.startsWith('Open weights') ? 'open' : /^(API|Hosted)/.test(classification) ? 'hosted' : '',
        compute,parameters
      }));
    }).finally(()=>{scaleLoading=null;});
    await scaleLoading;
  }
  function currentBounds() {
    if(metric()==='index') return spans[version()];
    const times=scaleData.filter(canShow).map(model=>modelTime(model.date));
    return times.length ? [new Date(Math.min(...times)).toISOString().slice(0,10),snapshot] : ['1950-01-01',snapshot];
  }
  function resetDates() {
    const [start,end]=currentBounds();
    ['from','to'].forEach(name=>{field(name).min=start;field(name).max=end;});
    field('from').value=start;
    field('to').value=end;
  }
  function group(model) {
    const mode=field('color').value;
    if(mode==='access') return {open:'Open weights',hosted:'Hosted proprietary'}[model.access] || 'Other or unknown access';
    if(mode==='domain') return model.domain?.split(',')[0].trim() || 'Unspecified domain';
    if(mode==='country') return model.country?.split(',')[0].trim() || 'Unspecified country';
    if(mode==='none') return 'All models';
    return model.developer || 'Unspecified developer';
  }
  function read(model) {
    const target=output('readout');
    if(!model) {
      target.textContent=visible.length ? 'Select a point or choose a model in Graph settings.' : 'No models match these settings.';
      return;
    }
    target.replaceChildren(document.createTextNode((metric()==='index' ? describe(model) :
      [model.name,model.developer,historicalDate(model.date),metricValue(model,metric()),model.confidence].filter(Boolean).join(' · '))+' · '));
    link(target,'Source',model.source);
  }
  function update() {
    const source=metric()==='index' ? series[version()] : scaleData.filter(canShow);
    const developers=[...new Set(source.map(model=>model.developer).filter(Boolean))].sort();
    const developer=field('developer').value;
    field('developer').replaceChildren(new Option('All developers',''),...developers.map(x=>new Option(x)));
    if(developers.includes(developer)) field('developer').value=developer;
    const [start,end]=currentBounds();
    const dates=[field('from').value||start,field('to').value||end].sort();
    range=dates.map(startOfDay);
    if(range[0]===range[1]) range[1]+=day;
    const words=field('query').value.toLowerCase().trim().split(/\s+/);
    visible=source.filter(model=>{
      const time=modelTime(model.date);
      return time>=range[0] && time<=range[1] &&
        (!field('developer').value || model.developer===field('developer').value) &&
        words.every(word=>(model.name+' '+model.developer).toLowerCase().includes(word));
    }).sort((a,b)=>modelTime(a.date)-modelTime(b.date));
    field('model').replaceChildren(new Option('Choose a plotted model',''),...visible.map((model,index)=>new Option(model.name,String(index))));
    if(!visible.includes(selected)) selected=undefined;
    if(selected) field('model').value=String(visible.indexOf(selected));
    const counts=new Map();
    visible.forEach(model=>counts.set(group(model),(counts.get(group(model))??0)+1));
    const categories=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,colors.length).map(([label],i)=>[label,colors[i]]);
    const palette=new Map(categories);
    output('legend').replaceChildren();
    for(const [label,color] of categories) {
      const entry=element(output('legend'),'span');
      element(entry,'i').style.setProperty('--point-color',color);
      entry.append(label);
    }
    if(counts.size>categories.length) element(output('legend'),'span','Other groups in grey');
    output('caption').textContent=`${visible.length} models · `+(metric()==='index'
      ? `Intelligence Index v${version()} · Selected scored releases. ${version()==='4.0' ? 'Historical scores are approximate.' : 'Month-only dates are shown near the middle of the known interval.'}`
      : 'Epoch AI · Notable models · Hollow points identify speculative estimates. Counts on the vertical axis use a logarithmic scale.');
    if (field('trend').checked) output('caption').append(' Dashed line fits the visible points.');
    if (metric()!=='index' && field('era').checked) output('caption').append(' Shading marks 2010 onward.');
    output('version-label').hidden=metric()!=='index';
    field('era').closest('label').hidden=metric()==='index';
    read(selected);
    if(tableView) drawTable();
    else draw(palette);
  }
  let lastPalette=new Map();
  function draw(palette=lastPalette) {
    lastPalette=palette;
    if(tableView || !range) return;
    const log=metric()!=='index';
    const value=model=>log ? Math.log10(model[metric()]) : model.score;
    const measures=visible.map(value);
    const low=log && measures.length ? Math.floor(Math.min(...measures)) : 0;
    const high=log && measures.length ? Math.max(low+1,Math.ceil(Math.max(...measures))) : 70;
    const tickSize=log ? Math.max(1,Math.ceil((high-low)/10)) : 10;
    plot=makePlot(canvas,version(),{range,bounds:[low,high],tickSize,title:metricTitles[metric()],log,shade:log && field('era').checked});
    if(!plot) return;
    markers.replaceChildren();
    if(field('trend').checked && visible.length>2) {
      const x=visible.map(model=>(modelTime(model.date)-range[0])/day);
      const meanX=x.reduce((a,b)=>a+b,0)/x.length;
      const meanY=measures.reduce((a,b)=>a+b,0)/x.length;
      const variance=x.reduce((sum,t)=>sum+(t-meanX)**2,0);
      if(variance>0) {
        const slope=x.reduce((sum,t,i)=>sum+(t-meanX)*(measures[i]-meanY),0)/variance;
        const predict=time=>meanY+slope*((time-range[0])/day-meanX);
        const times=[visible[0],visible.at(-1)].map(model=>modelTime(model.date));
        const {ctx,left,top,right,bottom}=plot;
        ctx.save();
        ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
        ctx.beginPath();ctx.setLineDash([6,4]);ctx.strokeStyle='#486255';ctx.lineWidth=2;
        ctx.moveTo(plot.x(times[0]),plot.y(predict(times[0])));
        ctx.lineTo(plot.x(times[1]),plot.y(predict(times[1])));
        ctx.stroke();ctx.restore();
      }
    }
    const labelPlaces=[];
    const labelled=new Set([...visible].sort((a,b)=>value(b)-value(a)).slice(0,8));
    visible.forEach((model,index)=>{
      const atX=plot.x(modelTime(model.date));
      const atY=plot.y(value(model));
      const color=palette.get(group(model))||'#61736a';
      const button=element(markers,'button');
      button.type='button';
      button.className='index-point'+(log ? ' scale-marker' : '')+(log && model.confidence==='Speculative' ? ' speculative' : '')+
        (!log && model.access==='open' ? ' diamond' : '');
      button.title=`${model.name} · ${historicalDate(model.date)} · ${metricValue(model,metric())}`;
      button.setAttribute('aria-label',button.title);
      button.setAttribute('aria-pressed',String(model===selected));
      if(visible.length>75) button.tabIndex=-1;
      button.style.setProperty('--point-x',`${100*atX/plot.width}%`);
      button.style.setProperty('--point-y',`${100*atY/plot.height}%`);
      button.style.setProperty('--point-color',color);
      button.addEventListener('focus',()=>read(model));
      button.addEventListener('pointerenter',()=>read(model));
      button.addEventListener('pointerleave',()=>read(selected));
      button.addEventListener('click',()=>{
        selected=model;
        field('model').value=String(index);
        markers.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
        button.setAttribute('aria-pressed','true');
        read(model);
      });
      if(field('labels').checked && (labelled.has(model) || model===selected) && plot.width>360) {
        const {ctx}=plot;
        ctx.font='600 11px system-ui';
        const width=ctx.measureText(model.name).width;
        const y=atY>plot.top+15 ? atY-9 : atY+15;
        const x=Math.max(plot.left,Math.min(atX+6,plot.right-width));
        if(!labelPlaces.some(([u,v,w])=>Math.abs(v-y)<13 && x<u+w+4 && u<x+width+4)) {
          ctx.textAlign='left';ctx.fillStyle=color;ctx.fillText(model.name,x,y);
          labelPlaces.push([x,y,width]);
        }
      }
    });
  }
  function drawTable() {
    const table=output('table');
    table.replaceChildren();
    table.createCaption().textContent=output('caption').textContent;
    const head=table.createTHead().insertRow();
    ['Model','Release date','Developer',metricTitles[metric()],'Source'].forEach(text=>{element(head,'th',text).scope='col';});
    const body=table.createTBody();
    [...visible].reverse().forEach(model=>{
      const row=body.insertRow();
      element(row,'th',model.name).scope='row';
      element(row,'td',historicalDate(model.date));
      element(row,'td',model.developer||'—');
      element(row,'td',metricValue(model,metric()));
      link(element(row,'td'),'Source',model.source);
    });
  }
  if (matchMedia('(max-width: 760px)').matches) section.querySelector('.explorer-settings').open=false;
  resetDates();
  update();
  field('metric').addEventListener('change',async()=>{
    if(metric()!=='index') {
      try { await loadScale(); }
      catch { field('metric').value='index'; update(); output('readout').textContent='Training-scale data could not load. Try again.'; return; }
    }
    resetDates();update();
  });
  field('version').addEventListener('change',()=>{resetDates();update();});
  ['color','developer','from','to','labels','trend','era'].forEach(key=>field(key).addEventListener('change',update));
  field('query').addEventListener('input',update);
  field('model').addEventListener('change',()=>{
    selected=field('model').value==='' ? undefined : visible[Number(field('model').value)];
    read(selected);draw();
  });
  section.querySelectorAll('[data-period]').forEach(button=>button.addEventListener('click',()=>{
    resetDates();
    const year=button.dataset.period;
    if(year!=='all') field('from').value=[currentBounds()[0],year+'-01-01'].sort()[1];
    update();
  }));
  section.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
    tableView=button.dataset.view==='table';
    section.querySelectorAll('[data-view]').forEach(choice=>choice.setAttribute('aria-pressed',String(choice===button)));
    output('graph-view').hidden=tableView;output('table-view').hidden=!tableView;
    update();
  }));
  section.querySelector('[data-action="reset"]').addEventListener('click',()=>{
    for(const [key,value] of [['metric','index'],['version','4.0'],['developer',''],['query',''],['color','developer']]) field(key).value=value;
    field('labels').checked=true; field('trend').checked=false; field('era').checked=true;
    selected=undefined;resetDates();update();
  });
  new ResizeObserver(()=>draw()).observe(canvas.parentElement);
}

const [explorer,race] = document.querySelectorAll('.release-chart');
mountExplorer(explorer);
mountRace(race);
