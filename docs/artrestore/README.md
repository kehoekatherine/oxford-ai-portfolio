# ReImage AI — Image and artwork restoration lab

[Open ReImage AI on Hugging Face](https://huggingface.co/spaces/kkehoe/ReImage-AI). This is the live editor for the Oxford AI portfolio. The old portfolio application URL redirects here.

## How to use the editor

- To enhance detail in a visible face or a dark region, keep **Enhance existing detail** selected, click **Mark area**, brush over the subject, and click **Enhance selected detail**. This applies bounded local contrast to the existing pixels, with proportional RGB changes to preserve color and no general exposure adjustment. **Optional lighting adjustment** is available separately.
- For missing or damaged pixels, switch to **Reconstruct damage**, mark the damage, and run **Reconstruct selected damage (LaMa)**. Treat the generated pixels as estimates. Pixels captured as flat black contain no recoverable detail.
- Use **Upscale with Real-ESRGAN 4×** for a neural upscale preview and PNG export. The current browser model resizes an input longer than 256 pixels before 4× inference. Basic sliders, interpolation, original comparison, undo, and export are in the same editor.

## Deployment and attribution

The free Static Space runs in the browser via ONNX Runtime Web and WebAssembly. First use downloads model weights. Image pixels stay on the device. [Versioned Space source](../../reimage-space/index.html).

- [Real-ESRGAN general x4v3 ONNX](https://huggingface.co/thisismert/real-esrgan-onnx), based on [the official Real-ESRGAN weights](https://github.com/xinntao/Real-ESRGAN), BSD-3-Clause.
- [LaMa 512 int8 ONNX](https://huggingface.co/g-ronimo/lama), based on [Suvorov et al., WACV 2022](https://arxiv.org/abs/2109.07161), Apache-2.0. The download is about 62 MB. The model processes a 512 × 512 input and composites the prediction into the selected area.

## Verification

On the hosted editor, load the built-in 144 × 112 sample. Mark the dark shape in detail mode and apply local enhancement. The enhancement control is enabled and reconstruction is disabled. Upscaling returns a 576 × 448 preview. Switch to damage reconstruction, mark a small area and run LaMa. The test confirms both model paths and the selection controls. Visual quality on real portraits and historic artwork has not been benchmarked.
