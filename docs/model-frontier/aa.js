// Selected report values as published on Artificial Analysis model pages.
// Shared suite version: 5.0.2. Rounded token counts are shown as published.
export const aa = [
  ['Claude Fable 5.2','Anthropic','Hosted proprietary','Max, default fallback',65,26.54,41.9,'274k','claude-fable-5-2'],
  ['GPT-6.2 Astra','OpenAI','Hosted proprietary','Max',62,4.00,17.9,'41k','gpt-6-2-astra'],
  ['Gemini 4 Neon','Google','Hosted proprietary','Xhigh',62,6.44,22.1,'142k','gemini-4-neon'],
  ['MiniMax M4','MiniMax','Hosted proprietary','Max',47,1.74,29.3,'149k','minimax-m4'],
  ['Kimi K3.1 Pro','Kimi','Open weights','Max',47,3.68,37.4,'72.2k','kimi-k3-1-pro'],
  ['DeepSeek V4.1 Flash 1017','DeepSeek','Open weights','Max',32,0.60,11.1,'139k','deepseek-v4-1-flash-1017'],
  ['Muse Spark Open','Meta','Open weights','Xhigh',25,1.77,5.3,'66.4k','muse-spark-open'],
  ['Qwen4 35B A3B','Alibaba','Open weights','Xhigh',25,0.55,27.2,'205k','qwen4-35b-a3b']
].map(([name,developer,access,effort,score,cost,minutes,output,id])=>({name,developer,access,effort,score,cost,minutes,output,id,source:'https://artificialanalysis.ai/models/'+id}));
