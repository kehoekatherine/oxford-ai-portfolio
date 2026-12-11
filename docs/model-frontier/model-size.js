// Architecture counts as reported by the model publisher, with scope where relevant.
// Keys are the evaluator's exact model IDs; aliases are explicit across the two benchmarks.
const hub = 'https://huggingface.co/';
const records = {
  'beam-1.0': ['501B','23B',hub+'reflection/Beam-1.0-501B-A23B'],
  'deepseek-v4-flash': ['284B','13B',hub+'deepseek-ai/DeepSeek-V4-Flash-0731'],
  'deepseek-v4.1-flash': ['552B backbone','16B',hub+'deepseek-ai/DeepSeek-V4.1-Flash'],
  'deepseek-v4.1-flash-1017': ['552B backbone','16B','https://artificialanalysis.ai/models/deepseek-v4-1-flash-1017'],
  'ergo-1.0': ['1.1T','55B',hub+'Amazon-FMR/Ergo'],
  'gemma-4-31b': ['30.7B','Dense model',hub+'google/gemma-4-31B-it'],
  'glm-5.3': ['753B','40B','https://artificialanalysis.ai/models/glm-5-3'],
  'glm-5.3-flash': ['320B','18B',hub+'zai-org/GLM-5.3-Flash'],
  'inkling': ['975B','41B',hub+'thinkingmachines/Inkling'],
  'inkling-2-mini': ['26.4B','3.4B (5.4B effective with layer reuse)',hub+'thinkingmachines/Inkling-2-Mini'],
  'inkling-2-small': ['594B','17B',hub+'thinkingmachines/Inkling-2-Small'],
  'kimi-k3': ['2.8T','104B',hub+'moonshotai/Kimi-K3'],
  'kimi-k3.1-pro': ['2.8T','104B',hub+'moonshotai/Kimi-K3.1-Pro'],
  'mimo-v2.6-pro': ['1.02T','42B',hub+'XiaomiMiMo/MiMo-V2.6-Pro-RL'],
  'minimax-m3': ['≈428B','≈23B',hub+'MiniMaxAI/MiniMax-M3'],
  'minimax-m3.1-flash': ['≈428B','23B',hub+'MiniMaxAI/MiniMax-M3.1-Flash'],
  'minimax-m4': ['2.74T','66B','https://www.minimax.io/blog/m4'],
  'mistral-large-4-0': ['≈1T','≈52B including embeddings and output layers',hub+'mistralai/Mistral-Large-4-1T-A52B'],
  'muse-spark-open': ['816B','42B',hub+'meta-models/Muse-Spark-Open-816B-A42B'],
  'nemotron-lightning-3.5': ['30B','3B',hub+'nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16'],
  'nemotron-super-vl-3.5': ['120B','12B',hub+'nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-BF16'],
  'nemotron-super-vl-3.5-nvfp4': ['120B','12B',hub+'nvidia/NVIDIA-Nemotron-3.5-Super-VL-120B-A12B-NVFP4'],
  'nemotron-ultra-3': ['550B','55B',hub+'nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16'],
  'qwen3.8-27b': ['27B','Dense model',hub+'Qwen/Qwen3.8-27B'],
  'qwen3.8-flash': ['125B backbone','6B',hub+'Qwen/Qwen3.8-Flash-Next'],
  'qwen3.8-max': ['2.4T','95B',hub+'Qwen/Qwen3.8-2.4T-A95B'],
  'qwen4-35b-a3b': ['35B backbone','3B',hub+'Qwen/Qwen4-35B-A3B'],
  'smaug-nemotron-3.5-nvfp4': ['120B','12B',hub+'abacusai/Smaug-Nemotron-3.5-NVFP4'],
  'step-5-preview': ['600B','27B',hub+'stepfun-ai/Step-5-Preview']
};
const aliases = {
  'deepseek-v4-1-flash-1017': 'deepseek-v4.1-flash-1017',
  'kimi-k3-1-pro': 'kimi-k3.1-pro'
};

export function modelSize(id) {
  return records[aliases[id] ?? id];
}
