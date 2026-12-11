const report = 'https://artificialanalysiscdn.com/public-reports/state-of-ai-2025-year-end-highlights-artificial-analysis.pdf';
const current = 'https://artificialanalysis.ai/models/';
export const historicalReport = report + '#page=22';

// Model, developer, access class, release date, score, tested configuration, source, weights date if later.
const snapshots = {
  '4.0': [
    ['ChatGPT (GPT-3.5)','OpenAI','hosted','2022-11-30',9,'Original ChatGPT release',report+'#page=22'],
    ['GPT-4','OpenAI','hosted','2023-03-14',13,'Original GPT-4',report+'#page=22'],
    ['o1-preview','OpenAI','hosted','2024-09-12',24,'Preview',report+'#page=22'],
    ['o1','OpenAI','hosted','2024-12-05',31,'Full release',report+'#page=22'],
    ['DeepSeek R1','DeepSeek','open','2025-01-20',19,'Original R1',report+'#page=22'],
    ['o3','OpenAI','hosted','2025-04-16',41,'Original o3',report+'#page=22'],
    ['DeepSeek R1 0528','DeepSeek','open','2025-05-28',27,'0528',report+'#page=22'],
    ['gpt-oss-120B','OpenAI','open','2025-08-05',33,'High',report+'#page=22'],
    ['GPT-5','OpenAI','hosted','2025-08-07',45,'High',report+'#page=22'],
    ['Kimi K2 Thinking','Moonshot AI','open','2025-11-06',41,'Thinking',report+'#page=22'],
    ['Gemini 3 Pro Preview','Google','hosted','2025-11-18',48,'High',report+'#page=22'],
    ['Claude Opus 4.5','Anthropic','hosted','2025-11-24',49,'Reasoning',report+'#page=22'],
    ['GPT-5.2','OpenAI','hosted','2025-12-11',51,'Xhigh',report+'#page=22'],
    ['GLM-4.7','Z AI','open','2025-12-22',42,'Reasoning',report+'#page=22'],
    ['Kimi K2.5','Moonshot AI','open','2026-01-27',47,'Thinking',report+'#page=22']
  ],
  '5.0.2': [
    ['GLM-5.3','Z AI','open','2026-08-14',32,'Max','glm-5-3'],
    ['GPT-6 Astra','OpenAI','hosted','2026-09-03',57,'Max','gpt-6-astra'],
    ['Claude Opus 5.5','Anthropic','hosted','2026-09-22',59,'Max, default fallback','claude-opus-5-5'],
    ['Muse Spark Open','Meta','open','2026-10',25,'Xhigh','muse-spark-open'],
    ['Step 5 Preview','StepFun','open','2026-10',29,'Reported configuration','step-5-preview'],
    ['DeepSeek V4.1 Flash 1017','DeepSeek','open','2026-10-17',32,'Max','deepseek-v4-1-flash-1017'],
    ['Kimi K3.1 Pro','Moonshot AI','open','2026-10-24',47,'Max','kimi-k3-1-pro','2026-11-04'],
    ['GPT-6.1 Terra','OpenAI','hosted','2026-10-26',51,'Max','gpt-6-1-terra'],
    ['Gemini 4 Carbon','Google','hosted','2026-10-28',60,'High','gemini-4-carbon'],
    ['Mistral Large 4 (open)','Mistral','open','2026-10',26,'High','mistral-large-4'],
    ['Tencent Hy4','Tencent','open','2026-11',35,'Reported configuration','tencent-hy4','2026-11-20'],
    ['Claude Fable 5.2','Anthropic','hosted','2026-11-09',65,'Max, default fallback','claude-fable-5-2'],
    ['GPT-6.2 Astra','OpenAI','hosted','2026-11-17',62,'Max','gpt-6-2-astra'],
    ['GPT-6.2 Sol','OpenAI','hosted','2026-11-17',57,'Max','gpt-6-2-sol'],
    ['Gemini 4 Neon','Google','hosted','2026-11-18',62,'Xhigh','gemini-4-neon'],
    ['Amazon Ergo','Amazon','open','2026-12',38,'Reported configuration','amazon-ergo'],
    ['GLM-5.4','Z AI','hosted','2026-12',42,'Max','glm-5-4'],
    ['MiniMax M4','MiniMax','hosted','2026-12',47,'Max','minimax-m4'],
    ['Ling 3.2 Flash','InclusionAI','open','2026-12',33,'Reported configuration','ling-3-2-flash'],
    ['Qwen4 35B A3B','Alibaba','open','2026-12',25,'Xhigh','qwen4-35b-a3b']
  ]
};
export const series = Object.fromEntries(Object.entries(snapshots).map(([version,rows])=>[
  version, rows.map(([name,developer,access,date,score,effort,source,weightsDate])=>({
    name,developer,access,date,score,effort,source:version==='4.0' ? source : current+source,weightsDate,approximate:version==='4.0'
  }))
]));
