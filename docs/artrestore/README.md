# ReImage AI — Image and artwork restoration lab

[Open ReImage AI on Hugging Face](https://huggingface.co/spaces/kkehoe/ReImage-AI). This is the live editor for the Oxford AI portfolio. The old portfolio application URL redirects here.

## How to use the editor

1. **Evaluate and enhance.** Choose 1, 3 or 5 passes. Each pass evaluates alternatives from the current image and keeps a candidate only when its heuristic score improves. The round stops early when no candidate improves the score. You can run another round or open the manual sliders.
2. **Refine a selected area.** Choose **Enhance existing detail**, **Adjust local lighting** or **Reconstruct missing or damaged pixels**. Mark the area on the preview and apply the selected tool. Detail enhancement uses bounded local contrast without a general exposure adjustment. Lighting changes the selected shadows. LaMa estimates missing content. Pixels captured as flat black contain no recoverable detail.
3. **Compare and export.** Review the preview against the original. Optional **Real-ESRGAN 4×** inference resizes inputs longer than 256 pixels before upscaling. Download the result as a PNG.


## Deployment and attribution

The free Static Space runs in the browser via ONNX Runtime Web and WebAssembly. First use downloads model weights. Image pixels stay on the device. [Versioned Space source](../../reimage-space/index.html).

- [Real-ESRGAN general x4v3 ONNX](https://huggingface.co/thisismert/real-esrgan-onnx), based on [the official Real-ESRGAN weights](https://github.com/xinntao/Real-ESRGAN), BSD-3-Clause.
- [LaMa 512 int8 ONNX](https://huggingface.co/g-ronimo/lama), based on [Suvorov et al., WACV 2022](https://arxiv.org/abs/2109.07161), Apache-2.0. The download is about 62 MB. The model processes a 512 × 512 input and composites the prediction into the selected area.

## Verification

On the hosted editor, load the built-in 144 × 112 sample. Mark the dark shape in detail mode and apply local enhancement. Only the chosen action is enabled after marking. Verify that the evaluation can stop without applying changes and that local lighting generates a preview with export enabled. Upscaling returns a 576 × 448 preview. Switch to damage reconstruction, mark a small area and run LaMa. The test confirms both model paths and the selection controls. Visual quality on real portraits and historic artwork has not been benchmarked.
