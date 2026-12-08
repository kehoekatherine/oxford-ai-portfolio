# Kaggle Competition: RSNA Knee Abnormality Detection

## Reviewer links

- [Source repository](https://github.com/kehoekatherine/oxford-ai-portfolio/tree/main/docs/rsna-knee-abnormality-detection)
- [Reproducible evaluation script](evaluate.cjs) and [local setup](#reproduce-locally). A research notebook is pending.
- [Live application](https://kehoekatherine.github.io/oxford-ai-portfolio/rsna-knee-abnormality-detection/)
- [Model card and technical documentation](#architecture-and-model-card)
- [Kaggle overview](https://www.kaggle.com/competitions/rsna-knee-abnormality-detection/overview) and [Kaggle data guide](https://www.kaggle.com/competitions/rsna-knee-abnormality-detection/data)

## Business problem and opportunity

The project helps AI students and portfolio reviewers understand how a detector can learn a signal and how easily that signal can depend on the data source. A learner can compare a blind synthetic case, an uploaded photo and a live classification simulation in a single browser session. The RSNA challenge provides the research context. Demand and commercial applicability have yet to be measured.

## Hypothesis and evaluation

A small neural network can learn to identify an injected bright spot using two local contrast features. The constant-class baseline scores 50% on a balanced holdout. Using generator seed 512 for 160 training examples, model seed 932, 350 full-batch updates at learning rate 0.13 and a decision threshold of 0.5, the model correctly classified 100 of 100 examples in each class from a separate generator stream seeded at 811. Both splits share the same image generator, so the result measures performance under controlled synthetic conditions. Robustness across other generators, scanners or clinical populations remains unmeasured. The clinical examples have descriptive captions and no pixel-level reference masks for a localization score. A sensible next baseline is a threshold on peak contrast alone.

### Split audit and stress test

Training and test images used separate seeds. The evaluation script checks SHA-256 hashes of displayed pixel arrays and found zero exact training duplicates in either test split. Both tests are synthetic. The original holdout used the same generator settings and achieved 200/200. The shifted test used seed 913, a weaker injected spot, more noise, narrower shapes and tilt. The unchanged model scored 110/200 (55%), with 10/100 sensitivity for injected spots and 100/100 correct on the no-spot class. The balanced constant-class baseline scored 100/200. This tests generator sensitivity and provides no estimate of clinical performance.

### External model for full MRI studies

The authors of [RSNA v76](https://github.com/huanghoujing/kaggle_rsna2026_knee) report private leaderboard macro AUROC of 0.950 for 12 study-level findings. Their [inference instructions and notebook](https://github.com/huanghoujing/kaggle_rsna2026_knee/blob/reproduce/docs/submission.md) use multiple DICOM series per study and separately released weights. V76 is an external research model, and its reported benchmark is independent of this portfolio. The six published image exports lack the complete study series needed by that workflow. The portfolio integrates v76 via its released prediction CSV. Inference runs in the original Kaggle notebook or the documented Python environment. The browser parses the twelve outputs for each StudyInstanceUID and can match expert binary labels from a separate CSV by study and finding. It reports label coverage and mean squared probability error across known labels for the selected study. Matched findings are ordered from greatest to least absolute difference from the 0/1 expert label. For studies without matched labels, the viewer shows the highest model scores and states that agreement cannot be determined. Match rates cannot be inferred from missing labels, and a per-study Brier score does not reproduce competition AUROC. The browser keeps imported files local. Model provenance remains that of the selected export. Individual published images stay in the teaching-case workflow.

## Architecture and model card

- **Synthetic reveal.** The 12 selectable grayscale knee phantoms vary in width, position, tilt and noise, and six contain an injected spot. The image feeds a local contrast filter. Peak contrast and the number of flagged locations feed a 2 → 6 → 1 network with tanh hidden units and a sigmoid head.
- **Photo upload.** The browser decodes PNG, JPEG or WebP and resizes it into a 72 × 72 image. The detector highlights pixels whose local brightness contrast exceeds the fixed threshold. The synthetic classifier is reserved for generated samples.
- **Learning simulation.** A separate 2 → 4 → 5 → 7 → 2 → 1 network trains on a circle classification task. The interface shows the decision surface and binary cross-entropy on separate training and holdout points.
- **Deployment.** Static HTML, CSS and JavaScript run without dependencies or a backend. GitHub Pages serves the portfolio's docs directory. Revert the publishing commit and redeploy to roll back.

## Reproduce locally

Open `index.html` in a modern browser. Choose Real knee MRI or Synthetic blind test, select a case, then read the published finding or analyze and reveal the synthetic label. Use Next sample to continue. Run `node evaluate.cjs` with Node.js 18 or later to reproduce the held-out experiment, and `node --check lab.js` to check syntax. No packages need to be installed.

### Full-study examples

The portfolio can load three sets of study-level model scores from [version 2 of the published v76 Kaggle notebook output](https://www.kaggle.com/code/houjinghuang/rsna-knee-v76-inference/output). The demo rounds scores to three decimals and uses local display IDs. The [Kaggle data page](https://www.kaggle.com/competitions/rsna-knee-abnormality-detection/data?select=test_series) provides the corresponding example DICOM series under [competition terms](https://www.kaggle.com/competitions/rsna-knee-abnormality-detection/rules). The portfolio hosts model scores only, and the example studies do not have public expert labels for agreement scoring. These are outputs from the original author's run, without independent validation here.

[NYU fastMRI](https://fastmri.med.nyu.edu/) provides multi-sequence clinical DICOM studies under a data sharing agreement. The [OsiriX DICOM library](https://www.osirix-viewer.com/resources/dicom-image-library/) lists KNEE and KNIX teaching archives under its membership and research-use terms. Neither source has been run through v76 for this portfolio.

## Published MRI review cases

The live demonstration includes six Creative Commons–licensed images from Wikimedia Commons. The teaching case review shows the published image alongside the published finding, the relevant anatomy, a short interpretation, and source attribution. The local-brightness overlay is available for synthetic cases and uploaded images. Full-study model scores are available in the v76 viewer. Original images may include annotations. Cases 3 and 4 come from the same study. The images are teaching examples and are excluded from training and evaluation.

- [MRI case 1](https://commons.wikimedia.org/wiki/File:MRT_ACL_PCL_01.jpg) by Marios G. Lykissas, George I. Mataliotakis, Nikolaos Paschos, Christos Panovrakos, Alexandros E. Beris and Christos D. Papageorgiou, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- [MRI case 2](https://commons.wikimedia.org/wiki/File:MRI_meniscus_tear.jpg) by Ciernik M, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [MRI case 3](https://commons.wikimedia.org/wiki/File:MRT_VKB-Riss_T1.jpg) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [MRI case 4](https://commons.wikimedia.org/wiki/File:MRT_Bakerzyste.jpg) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [MRI case 5](https://commons.wikimedia.org/wiki/File:Meniscofemorale_Baender_MRT_Haemarthros_Pseudotear.png) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [MRI case 6](https://commons.wikimedia.org/wiki/File:Unhappy_triad_und_Kontusion_dorsolateral_-_MRT_PDW_SPIR_sag_cor_sag_sag_001.jpg) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

## Responsible AI

Data and model weights are generated locally. Uploaded files stay in the browser tab. Bright regions can arise from lighting, edges and texture. The demo has no clinical validation and should be used only for education. The project contains no competition DICOMs, reports, trained competition weights or leaderboard results.

## KPIs and roadmap

Measure blind-case reveal completion and whether learners can explain the difference between pixel contrast and an MRI finding after using the demo. Establish a baseline in a moderated learner pilot. For a competition baseline, obtain authorised access, build a study-level DICOM preprocessing pipeline, train 12-label outputs, evaluate with patient- or study-grouped splits and test calibration and per-finding performance before considering deployment.

## References

- Radiological Society of North America. [RSNA Knee Abnormality Detection AI Challenge (2026)](https://www.rsna.org/artificial-intelligence/ai-image-challenge/knee-mri-ai-challenge).
- Daniel Smilkov and Shan Carter. [TensorFlow Playground](https://playground.tensorflow.org/). The [upstream source](https://github.com/tensorflow/playground) is available under the [Apache License 2.0](https://github.com/tensorflow/playground/blob/master/LICENSE). This demo uses its own implementation of the training simulation.

## Pending rubric evidence

- **Market opportunity and KPIs.** Classroom and portfolio use are the current audience. Alternatives include standalone MRI teaching cases and neural-network visualizers. User demand, a learner pilot and KPI baselines have yet to be measured.
- **Future release criteria.** A clinical evaluation would require authorized study-level data, a complete clinical label set, held-out studies, per-finding metrics and review by clinical experts.
- **Assessment publication and AI disclosure.** Confirm course-specific requirements before submission. Codex assisted with implementation, evaluation scripting and drafting.
