# Oxford AI portfolio

Katherine Kehoe’s portfolio of applied AI and product development projects. Each new project follows the [publication template](template/PROJECT.md) and belongs in this portfolio.

## Projects

| Project | Model source | Application |
| --- | --- | --- |
| [E-commerce sentiment analysis](https://github.com/kehoekatherine/ecommerce-sentiment-analysis) | [Original Google Colab notebook](https://colab.research.google.com/drive/1Q9W_kmUsiglc0ZrNsxUhGaNdMtlVKkhS) | [SentimentIQ](https://kehoekatherine.github.io/ecommerce-sentiment-analysis/) |
| [Kaggle Competition: RSNA Knee Abnormality Detection](docs/rsna-knee-abnormality-detection/README.md) | [Pretrained RSNA L34 model](https://github.com/HazyViper/rsna-knee-2026-solution) | [Study predictions and expert evaluation](https://kehoekatherine.github.io/oxford-ai-portfolio/rsna-knee-abnormality-detection/) |
| [ReImage AI — Image and Artwork Restoration](docs/artrestore/README.md) | [TF-GAN ESRGAN research (planned neural integration)](https://github.com/tensorflow/gan/tree/master/tensorflow_gan/examples/esrgan) | [Launch ReImage AI browser MVP](https://kehoekatherine.github.io/oxford-ai-portfolio/artrestore/) |
| [Neural Network Simulator](docs/neural-network-simulator/README.md) | [Browser training implementation](docs/neural-network-simulator/simulator.js) | [Launch simulator](https://kehoekatherine.github.io/oxford-ai-portfolio/neural-network-simulator/) |

ReImage AI currently runs in the browser with local image enhancement, scratch/gap filling and interpolated 2×/4× export. GAN-powered super-resolution, neural deblurring and generative reconstruction are **not yet implemented**. [Read the implementation details and attribution](docs/artrestore/README.md).

The e-commerce project is included as a Git submodule. It also has its own [project repository](https://github.com/kehoekatherine/ecommerce-sentiment-analysis) with training code, evaluations, and the application workflow. Clone this portfolio with `--recurse-submodules` to include its project files.

SentimentIQ runs the original Colab notebook’s trained multilingual XLM-RoBERTa model in the browser. Its ONNX export achieved 91.09% accuracy on the reconstructed 1,437-review holdout. The latest saved Colab run reported 91.79% for XLM-RoBERTa and 75.78% for the baseline.

## Website

[Visit the Oxford AI portfolio](https://kehoekatherine.github.io/oxford-ai-portfolio/). The static site source is in `docs/` and GitHub Actions deploys it to GitHub Pages.

ReImage AI also includes a [pretrained TensorFlow Hub ESRGAN Python companion](docs/artrestore/neural_app.py) (source implemented; runtime and deployment pending). The Pages demo remains a classical browser baseline.
