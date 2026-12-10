# ReImage AI — Image and artwork restoration lab

## Reviewer links

- [Launch browser application](https://kehoekatherine.github.io/oxford-ai-portfolio/artrestore/)
- [Application source](https://github.com/kehoekatherine/oxford-ai-portfolio/tree/main/docs/artrestore)
- [TF-GAN ESRGAN example](https://github.com/tensorflow/gan/tree/master/tensorflow_gan/examples/esrgan)
- [TensorFlow Hub image enhancement tutorial](https://www.tensorflow.org/hub/tutorials/image_enhancing)

## Business problem and audience

Artists, archivists, students and people with old scanned photographs need an accessible way to improve visual legibility, repair small scratches and export a useful copy without installing specialist software.

## Current working application — browser MVP

Upload PNG/JPEG/WebP, view immediate previews, tune brightness, contrast, saturation, clarity/unsharp masking, light noise reduction and smoothing. Paint missing pixels with a brush, then fill the marked area using a deterministic, iterative average of surrounding pixels. Export an optionally 2× or 4× interpolated PNG. There is an original-image comparison toggle and a one-click heuristic auto-enhance preset. Browser-local processing avoids uploading source images to a server.

**Do not mistake this for a trained GAN:** This MVP does **not** yet perform neural deblurring, GAN super-resolution or generative image inpainting. The 2×/4× export uses ordinary canvas resampling and cannot reconstruct lost detail. Mask fill works best on small, smooth gaps; it does not faithfully reconstruct missing faces, brushstrokes or text. The maximum image dimension processed is 1600 pixels for responsiveness and large uploads are resampled. Quality depends on browser and hardware.

## Architecture and reproducibility

Static HTML, CSS and vanilla JavaScript; no backend, API key, external model weights or analytics. The canvas pipeline reads local pixel data, applies colour transforms, optional separable box smoothing, unsharp masking and local boundary-propagation fill. The upload remains in browser memory. Run locally with `python -m http.server 8000 --directory docs` and open `http://localhost:8000/artrestore/`, or use GitHub Pages. Test manually with a photo, an underexposed scan, a small scratch and a larger hole. No formal visual-quality benchmarking has yet been completed.

## Research hypothesis and evaluation plan

Hypothesis: learned restoration models will increase perceived legibility and structural fidelity beyond these deterministic baselines on representative blurry, scratched and low-resolution scans. Create a consented, rights-cleared holdout with known clean references and synthetic blur, downsampling and masks; assess PSNR, SSIM, LPIPS, latency and human-rated artistic fidelity. Separately evaluate real degraded artwork where ground truth is unavailable. Report failure modes and uncertainty rather than presenting synthesized texture as documentary truth.

## Model roadmap and attribution

1. **Planned neural super-resolution:** compare ESRGAN with interpolation baseline using the [TF-GAN ESRGAN example](https://github.com/tensorflow/gan/tree/master/tensorflow_gan/examples/esrgan) and/or the [pretrained TensorFlow Hub ESRGAN model](https://www.tensorflow.org/hub/tutorials/image_enhancing). TF-GAN is an archived repository as of April 2026, so use pinned, independently tested inference dependencies.
2. **Planned deblurring:** evaluate a suitable maintained model against sharpening and smoothing; verify code and model-weight licences before redistribution.
3. **Planned generative inpainting:** implement a separate selectable generative model for larger missing regions, with explicit disclosure that any filled details are hypothesised, not verified restorations.
4. Build before/after case studies and benchmark results; add user-selectable authenticity-preserving vs creative modes.

**References:** Wang, X. et al. (2018), *ESRGAN: Enhanced Super-Resolution Generative Adversarial Networks*, [arXiv:1809.00219](https://arxiv.org/abs/1809.00219). [TensorFlow-GAN project and examples](https://github.com/tensorflow/gan), Apache-2.0 code licence; [Google TensorFlow Hub ESRGAN tutorial](https://www.tensorflow.org/hub/tutorials/image_enhancing). This application is an original browser implementation inspired by restoration research; no TF-GAN source files, pretrained weights or training outputs are included in the MVP.

## Responsible AI and commercial outcomes

Obtain copyright permission and consent for historic scans. Process locally where possible; make creative reconstruction clearly distinguishable from faithful cleanup, preserve the original, never treat generated text/objects as evidence. Proposed metrics: task success, user-rated usefulness, completed exports, median processing time, visual quality metrics and accessibility.

## Status

**Browser-based MVP implemented.** No deployed-site confirmation or automated-browser acceptance test has been completed. **Neural AI features remain roadmap items, not implemented functionality.**

## Pretrained neural companion (source implemented; execution pending)

`neural_app.py` loads the pretrained TensorFlow Hub ESRGAN generator `captain-pool/esrgan-tf2/1`, following the official TensorFlow Hub image-enhancing tutorial. It is a separate Gradio application, not the TF-GAN training example itself. Run in Python 3.10: `pip install -r requirements.txt` then `python neural_app.py`. Model download and runtime tests are pending. No neural model is executed by the GitHub Pages browser MVP. ESRGAN performs 4× super-resolution, not semantic inpainting. Browser quality scoring is an unvalidated heuristic with an original-image deviation penalty, not GAN discriminator loss. No benchmark results are claimed.
