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
function makePlot(canvas, version) {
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
  const [from,to]=spans[version].map(startOfDay);
  const x=time=>left+(time-from)/(to-from)*(right-left);
  const y=score=>bottom-score/70*(bottom-top);
  ctx.fillStyle='#f5f7f4';
  ctx.fillRect(left,top,right-left,bottom-top);
  ctx.font=`${width<430 ? 11 : 13}px system-ui`;
  ctx.fillStyle='#243d35';
  ctx.fillText('Artificial Analysis Intelligence Index',left,19);
  ctx.strokeStyle='#cad5ce';
  for(let score=0;score<=70;score+=10) {
    ctx.beginPath(); ctx.moveTo(left,y(score)); ctx.lineTo(right,y(score)); ctx.stroke();
    ctx.textAlign='right'; ctx.fillText(String(score),left-8,y(score)+4);
  }
  axisDates(version,width).forEach(([time,label])=>{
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
function mount(section, race) {
  const field=key=>section.querySelector(`[data-field="${key}"]`);
  const output=key=>section.querySelector(`[data-output="${key}"]`);
  const canvas=section.querySelector('canvas');
  const markers=section.querySelector('.index-points');
  const version=()=>field('version').value;
  const models=()=>series[version()];
  const developers=()=>[...new Set(models().map(model=>model.developer))].sort();
  const developerColor=model=>colors[developers().indexOf(model.developer)%colors.length];
  const readout=output('readout');
  let active=[];
  let records=[];
  let selected;
  let plot;
  function describePoint(model) {
    readout.replaceChildren(document.createTextNode(describe(model)+' · '));
    link(readout,'Benchmark source',model.source);
  }
  function showGap(time) {
    field('date').setAttribute('aria-valuetext',displayDay.format(time));
    const current=records.map(({items})=>items.findLast(model=>model.time<=time));
    const parts=records.map(({group},i)=>group.label+': '+(current[i] ? current[i].name+' · '+scoreText(current[i]) : 'no plotted score yet'));
    const [first,second]=current;
    let gap='';
    if (first && second) {
      const delta=first.score-second.score;
      gap=delta===0 ? ' · Tie' : ` · ${records[delta>0 ? 0 : 1].group.label} leads by ${version()==='4.0' ? 'about ' : ''}${Math.abs(delta)} points`;
    }
    readout.textContent=displayDay.format(time)+' · '+parts.join(' | ')+gap;
  }
  function paint() {
    plot=makePlot(canvas,version());
    if (!plot) return;
    markers.replaceChildren();
    if (race) {
      records.forEach(({group,items})=>line(plot,items,group));
      const time=startOfDay(spans[version()][0])+Number(field('date').value)*day;
      const {ctx,x,top,bottom}=plot;
      ctx.strokeStyle='#5e6b64';
      ctx.setLineDash([3,4]);
      ctx.beginPath(); ctx.moveTo(x(time),top); ctx.lineTo(x(time),bottom); ctx.stroke();
      ctx.setLineDash([]);
      showGap(time);
    }
    const visible=race ? records.flatMap(({group,items})=>items.map(model=>[model,group.color,model.time])) :
      active.map(model=>[model,developerColor(model),modelTime(model.date)]);
    visible.forEach(([model,color,time])=>{
      const button=element(markers,'button');
      button.type='button';
      button.className='index-point'+(model.access==='open' ? ' diamond' : '');
      button.title=describe(model);
      button.setAttribute('aria-label',button.title);
      button.style.setProperty('--point-x',`${100*plot.x(time)/plot.width}%`);
      button.style.setProperty('--point-y',`${100*plot.y(model.score)/plot.height}%`);
      button.style.setProperty('--point-color',color);
      if (!race) button.setAttribute('aria-pressed',String(model===selected));
      button.addEventListener('focus',()=>describePoint(model));
      button.addEventListener('click',()=>{
        if (race) {
          field('date').value=(time-startOfDay(spans[version()][0]))/day;
          showGap(time);
          paint();
          const replacement = [...markers.children].find(node=>node.title===button.title);
          replacement?.focus({preventScroll:true});
          showGap(time);
        } else {
          selected=model;
          field('model').value=model.name;
          markers.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
          button.setAttribute('aria-pressed','true');
          describePoint(model);
        }
      });
    });
  }
  function legend(items) {
    const root=output('legend');
    root.replaceChildren();
    items.forEach(({label,color,diamond})=>{
      const entry=element(root,'span');
      const swatch=element(entry,'i');
      swatch.style.setProperty('--point-color',color);
      if (diamond) swatch.className='diamond';
      entry.append(label);
    });
  }
  function update(resetDate=false) {
    if (race) {
      const chosen=groups[field('groups').value];
      records=chosen.map(group=>({group,items:milestones(models(),group,field('groups').value==='access')}));
      const date=field('date');
      date.min=0;
      date.max=(startOfDay(spans[version()][1])-startOfDay(spans[version()][0]))/day;
      if(resetDate) date.value=date.max;
      legend(chosen.map(group=>({...group,diamond:group.key==='open'})));
      const events=records.flatMap(({group,items})=>items.map(model=>({model,label:group.label,date:model.eventDate})));
      events.sort((a,b)=>modelTime(a.date)-modelTime(b.date));
      rowTable(output('table'),['Record-setting model','Release or weight date','Group','Index points','Source'],events);
    } else {
      const developer=field('developer').value;
      field('developer').replaceChildren(new Option('All developers',''),...developers().map(x=>new Option(x)));
      if (developers().includes(developer)) field('developer').value=developer;
      active=models().filter(model=>!field('developer').value || model.developer===field('developer').value)
        .sort((a,b)=>modelTime(a.date)-modelTime(b.date));
      field('model').replaceChildren(new Option('Choose a plotted model',''),...active.map(model=>new Option(model.name)));
      selected=active.find(model=>model===selected);
      if (selected) field('model').value=selected.name;
      const shapeKey=[{label:'Circle · hosted proprietary',color:'#253b34'},{label:'Diamond · open weights',color:'#253b34',diamond:true}];
      const labKey=developers().filter(lab=>active.some(model=>model.developer===lab)).map(lab=>({label:lab,color:developerColor({developer:lab})}));
      legend([...shapeKey,...labKey]);
      rowTable(output('table'),['Model','Release date','Developer','Index points','Source'],active.map(model=>({model,date:model.date,label:model.developer})));
      if (selected) describePoint(selected);
      else readout.textContent='Select a dot or choose a model to inspect its release and score.';
    }
    const period=version()==='4.0' ? 'v4.0 · selected historical releases. Scores are rounded readings of published historical points.' :
      'v5.0.2 · selected scored releases, checked 11 December 2026.';
    const meaning=race ? ' Step lines show running best scores among included models. Known later weights releases enter the open line when weights became public.' :
      ` ${active.length} plotted models. Month-only dates are positioned at the middle of the known month interval.`;
    output('caption').textContent=period+meaning;
    paint();
  }
  field('version').addEventListener('change',()=>update(true));
  if (race) {
    field('groups').addEventListener('change',()=>update());
    field('date').addEventListener('input',paint);
  } else {
    field('developer').addEventListener('change',()=>update());
    field('model').addEventListener('change',()=>{
      selected=active.find(model=>model.name===field('model').value);
      if (selected) describePoint(selected);
      else readout.textContent='Select a dot or choose a model to inspect its release and score.';
      paint();
    });
  }
  new ResizeObserver(paint).observe(canvas.parentElement);
  update(true);
}
document.querySelectorAll('.release-chart').forEach((section,index)=>mount(section,index===1));
