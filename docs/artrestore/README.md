# ReImage AI — Image and artwork restoration lab

[Open ReImage AI on Hugging Face](https://huggingface.co/spaces/kkehoe/ReImage-AI). This is the live editor for the Oxford AI portfolio. The old portfolio application URL redirects here.

## How to use the editor

1. **Evaluate and enhance.** Choose 1, 3 or 5 passes. Each pass evaluates alternatives from the current image and keeps a candidate only when its heuristic score improves. The round stops early when no candidate improves the score. You can run another round or open the manual sliders.
2. **Refine a selected area.** Choose **Enhance existing detail**, **Correct color fade**, **Adjust local lighting**, or **Reconstruct marked damage**. Mark the area on the preview and apply the selected tool. Detail enhancement uses a restrained local contrast filter that never reduces a pixel’s RGB values. Color fade correction can use two samples of similar material, one stained and one intact, to estimate a local color shift. **Repair a thin scratch** interpolates from intact pixels along the best-matching direction and is separate from LaMa’s generative fill. Local lighting uses a feathered mask and offers up to three stops of shadow lift with highlight protection. LaMa estimates missing content. Detail, lighting, and reconstruction show a before-and-after preview with explicit keep and discard controls. Pixels captured as flat black contain no recoverable detail.
3. **Compare and export.** Review the preview against the original. Optional **Real-ESRGAN 4×** processes the editor’s working image in overlapping tiles. The editor limits the working image to 1600 pixels on its longest side for browser performance. Compare neural and standard resizing at the same dimensions and select either PNG to download.


## Deployment and attribution

The free Static Space runs in the browser via ONNX Runtime Web and WebAssembly. First use downloads model weights. Image pixels stay on the device. [Versioned Space source](../../reimage-space/index.html).

- [Real-ESRGAN general x4v3 ONNX](https://huggingface.co/thisismert/real-esrgan-onnx), based on [the official Real-ESRGAN weights](https://github.com/xinntao/Real-ESRGAN), BSD-3-Clause.
- [LaMa 512 int8 ONNX](https://huggingface.co/g-ronimo/lama), based on [Suvorov et al., WACV 2022](https://arxiv.org/abs/2109.07161), Apache-2.0. The download is about 62 MB. The model takes an aspect-ratio-preserving 512 × 512 crop around the marked damage and its context. LaMa fills the marked area and feathers the join inside the mask. At image edges the input extends nearby border pixels for context. Broad selections can remove recognizable details and offer a separate color correction preview using the same mask. Large missing features cannot be recovered faithfully from context alone.

## Verification

On the hosted editor, load the built-in 384 × 288 sample. Mark the dark shape in detail mode and adjust detail strength. Run Real-ESRGAN and verify that both the standard and neural candidates have dimensions of 1536 × 1152. Switch to damage reconstruction, trace the light scratch, and preview LaMa. Keep the candidate to edit the image or discard it to return to the prior export. The repair preview retains its original 384 × 288 size. The smoke test verifies the interactions and inference paths. Repair fidelity on real portraits and historic artwork remains unbenchmarked.
