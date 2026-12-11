# Oxford AI portfolio

Katherine Kehoe’s portfolio of applied AI projects and research. Each new project follows the [publication template](template/PROJECT.md) and belongs in this portfolio.

## Projects

| Project | Model source | Application |
| --- | --- | --- |
| [E-commerce sentiment analysis](https://github.com/kehoekatherine/ecommerce-sentiment-analysis) | [Original Google Colab notebook](https://colab.research.google.com/drive/1Q9W_kmUsiglc0ZrNsxUhGaNdMtlVKkhS) | [SentimentIQ](https://kehoekatherine.github.io/ecommerce-sentiment-analysis/) |
| [Fintech Alert Triage — ClearPath AML](https://github.com/kehoekatherine/fintec-alert-triage) | [Rules engine and evaluation](https://github.com/kehoekatherine/fintec-alert-triage#classical-models) | [Open ClearPath AML](https://kehoekatherine.github.io/fintec-alert-triage/?view=analysis) |
| [Fintech Same Person — Watchlist Screening Desk](https://github.com/kehoekatherine/fintec-same-person) | [Rules-based entity resolver](https://github.com/kehoekatherine/fintec-same-person/tree/main/system) | [Open Watchlist Screening Desk](https://kehoekatherine.github.io/fintec-same-person/) |
| [Kaggle Competition: RSNA Knee Abnormality Detection](docs/rsna-knee-abnormality-detection/README.md) | [Pretrained RSNA L34 model](https://github.com/HazyViper/rsna-knee-2026-solution) | [Study predictions and expert evaluation](https://kehoekatherine.github.io/oxford-ai-portfolio/rsna-knee-abnormality-detection/) |
| [ReImage AI — Image and Artwork Restoration](docs/artrestore/README.md) | [Real-ESRGAN](https://huggingface.co/thisismert/real-esrgan-onnx) and [LaMa](https://huggingface.co/g-ronimo/lama) | [Launch ReImage AI](https://huggingface.co/spaces/kkehoe/ReImage-AI) |
| [Neural Network Simulator](docs/neural-network-simulator/README.md) | [Browser training implementation](docs/neural-network-simulator/simulator.js) | [Launch simulator](https://kehoekatherine.github.io/oxford-ai-portfolio/neural-network-simulator/) |

ReImage AI runs pretrained upscaling and masked reconstruction in the browser from a free Hugging Face Static Space. [Read the implementation, tests and model attribution](docs/artrestore/README.md).

The e-commerce project is included as a Git submodule. It also has its own [project repository](https://github.com/kehoekatherine/ecommerce-sentiment-analysis) with training code, evaluations, and the application workflow. Clone this portfolio with `--recurse-submodules` to include its project files.

SentimentIQ runs the original Colab notebook’s trained multilingual XLM-RoBERTa model in the browser. Its ONNX export achieved 91.09% accuracy on the reconstructed 1,437-review holdout. The latest saved Colab run reported 91.79% for XLM-RoBERTa and 75.78% for the baseline.

## Research

| Research entry | Sources | Reference |
| --- | --- | --- |
| [AI Model Atlas](docs/ai-model-atlas/README.md) | [Model catalog and reading list](docs/ai-model-atlas/catalog.js) | [Open AI Model Atlas](https://kehoekatherine.github.io/oxford-ai-portfolio/ai-model-atlas/) |
| [AI Model Frontier](docs/model-frontier/README.md) | [Epoch AI timeline](https://epoch.ai/data/ai-models), [LiveBench](https://livebench.ai/) and [Artificial Analysis](https://artificialanalysis.ai/models) | [Open AI Model Frontier](https://kehoekatherine.github.io/oxford-ai-portfolio/model-frontier/) |
| [AI Milestones and Pioneers](docs/ai-milestones/index.html) | Primary publications and awards linked in the timeline | [Open AI Milestones and Pioneers](https://kehoekatherine.github.io/oxford-ai-portfolio/ai-milestones/) |

## Website

[Visit the Oxford AI portfolio](https://kehoekatherine.github.io/oxford-ai-portfolio/). The static site source is in `docs/` and GitHub Actions deploys it to GitHub Pages.

ReImage AI also includes a [pretrained TensorFlow Hub ESRGAN Python companion](docs/artrestore/neural_app.py) for local Python use. The live neural demo runs in the Space.
