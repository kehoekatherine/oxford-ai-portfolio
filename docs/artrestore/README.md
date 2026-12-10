# ReImage AI — Image and artwork restoration lab

[Open ReImage AI on Hugging Face](https://huggingface.co/spaces/kkehoe/ReImage-AI). This is the live editor for the Oxford AI portfolio. The old portfolio application URL redirects here.

## How to use the editor

1. **Evaluate and enhance.** Choose 1, 3 or 5 passes. Each pass evaluates alternatives from the current image and keeps a candidate only when its heuristic score improves. The round stops early when no candidate improves the score. You can run another round or open the manual sliders.
2. **Refine a selected area.** Choose **Enhance existing detail**, **Adjust local lighting** or **Reconstruct missing or damaged pixels**. Mark the area on the preview and apply the selected tool. Detail enhancement has a strength control and uses bounded local contrast without a general exposure adjustment. The action for the current mode is also available directly beneath the selected image. Lighting changes the selected shadows. LaMa estimates missing content. Pixels captured as flat black contain no recoverable detail.
3. **Compare and export.** Review the preview against the original. Optional **Real-ESRGAN 4×** processes the editor’s working image in overlapping tiles. The editor limits the working image to 1600 pixels on its longest side for browser performance. Compare neural and standard resizing at the same dimensions and select either PNG to download.


## Deployment and attribution

The free Static Space runs in the browser via ONNX Runtime Web and WebAssembly. First use downloads model weights. Image pixels stay on the device. [Versioned Space source](../../reimage-space/index.html).

- [Real-ESRGAN general x4v3 ONNX](https://huggingface.co/thisismert/real-esrgan-onnx), based on [the official Real-ESRGAN weights](https://github.com/xinntao/Real-ESRGAN), BSD-3-Clause.
- [LaMa 512 int8 ONNX](https://huggingface.co/g-ronimo/lama), based on [Suvorov et al., WACV 2022](https://arxiv.org/abs/2109.07161), Apache-2.0. The download is about 62 MB. The model takes an aspect-ratio-preserving 512 × 512 crop around the marked damage and its context. Only selected pixels are replaced. For faces, cover only the missing pixels so visible features remain available as context. Large missing features may be implausible.

## Verification

On the hosted editor, load the built-in 384 × 288 sample. Mark the dark shape in detail mode and adjust detail strength. Run Real-ESRGAN and verify that both the standard and neural candidates have dimensions of 1536 × 1152. Switch to damage reconstruction, trace the light scratch, and run LaMa. The repair preview retains its original 384 × 288 size. The smoke test verifies the interactions and inference paths. Repair fidelity on real portraits and historic artwork remains unbenchmarked.
