# Kaggle Competition: RSNA Knee Abnormality Detection

## Reviewer links

- [Live study viewer](https://kehoekatherine.github.io/oxford-ai-portfolio/rsna-knee-abnormality-detection/#pretrained-review)
- [Original v76 Kaggle inference notebook](https://www.kaggle.com/code/houjinghuang/rsna-knee-v76-inference) and [predictor setup and released weights](https://github.com/huanghoujing/kaggle_rsna2026_knee/blob/reproduce/docs/submission.md)
- [v76 model documentation](https://github.com/huanghoujing/kaggle_rsna2026_knee) and [portfolio source](https://github.com/kehoekatherine/oxford-ai-portfolio/tree/main/docs/rsna-knee-abnormality-detection)

## Business problem and market opportunity

A complete knee MRI consists of multiple image series. This portfolio lets learners and reviewers interpret twelve study-level v76 scores and compare them with documented expert readings when available. The primary audience is AI coursework reviewers and imaging researchers. A clinical adoption study and user demand evidence are pending.

## Research hypothesis and evaluation design

On independent knee MRI exams, v76 should rank studies with a confirmed finding above studies without it. The random-ranking comparator is AUROC 0.5. Use complete study-level DICOM, independently adjudicated labels, studies excluded from training and model selection, and case-matched predictions. Report labelled sample counts, per-finding AUROC and macro AUROC. Prospective acceptance thresholds, confidence intervals and subgroup performance remain pending.

## Model and architecture

v76 is the published 26.4-million-parameter RSNA submission. It uses a RadImageNet-initialised ResNet-50 to encode 16 slice windows per series. Twelve attention queries aggregate evidence across those windows into study-level finding scores. The released weights are CC BY-NC-SA 4.0. The inference notebook runs on Kaggle GPU or in the documented Python environment. The portfolio serves static files on GitHub Pages and consumes resulting CSVs locally. Revert the portfolio commit and redeploy to roll back.

## Model attainment and expert evidence

| Evidence | Result | Interpretation |
| --- | --- | --- |
| Kaggle private test set | 0.950 macro AUROC | Reported competition benchmark across the 12 findings. AUROC measures ranking performance. |
| 58 RSNA expert-labelled studies | 0.9754 macro AUROC | Published in-sample check. These studies were used to train v76. |
| Three public example exams | Twelve scores per study | Original v76 notebook output. Expert labels are unavailable for these rows. |
| External expert-labelled cohort | Pending | Independent matched predictions and expert labels are needed. |

The authors report using a separate external set for model selection and did not release that set with the repository. The private Kaggle split supplies the published test score. The three publicly viewable predictions are example outputs and carry no expert reference. Splitting the 58 cases now cannot make them unseen by the released checkpoint.

Sources: [v76 release and leaderboard results](https://github.com/huanghoujing/kaggle_rsna2026_knee), [58-study check and training membership](https://github.com/huanghoujing/kaggle_rsna2026_knee/blob/reproduce/docs/training.md#the-gold-58-check), [published model output](https://www.kaggle.com/code/houjinghuang/rsna-knee-v76-inference/output).

## Gold-58 expert evaluation with L34

The [Gold-58 notebook](expert-evaluation/rsna-gold58-l34.ipynb) wraps the released L34 inference cell with a reproducible 12/12/34 threshold-fitting, validation and test split. It uses the original RSNA binary annotations, compares all 12 findings, and exposes a test study and DICOM slice browser. It reports errors and compares the fitted threshold with a fixed 0.50 threshold. L34's weights are frozen, and its authors report having excluded these 58 exams from weight fitting. Some upstream label development used the gold studies, which limits independence. The notebook has not been run on the authorised Kaggle data in this project. The public viewer remains a separate v76 example.

## Reproduce and compare

Run the upstream inference notebook or follow its local setup and weight instructions. Review the three published examples in the browser or import a v76 CSV and an expert CSV with matching StudyInstanceUID values and the twelve RSNA columns. Reference values may be 0, 1, or blank when unknown. The viewer reports study-level differences and Brier score, plus cohort per-finding AUROC and coverage. It averages findings with both positive and negative reference examples. The viewer cannot verify whether imported data were excluded from training.

Open the project index.html from a checkout for local viewing. Run node --check on lab.js and study-results.js to check syntax. The viewer has no third-party JavaScript dependencies.

## Responsible AI and teaching references

Scores are designed for research review. Interpret them with the source context and expert labels. Imported files stay in the browser tab. RSNA scans and study IDs stay at the source under the competition data terms. The separate teaching images show source findings and are independent of the three v76 example outputs.

- [MRI case 1](https://commons.wikimedia.org/wiki/File:MRT_ACL_PCL_01.jpg) by Marios G. Lykissas, George I. Mataliotakis, Nikolaos Paschos, Christos Panovrakos, Alexandros E. Beris and Christos D. Papageorgiou, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- [MRI case 2](https://commons.wikimedia.org/wiki/File:MRI_meniscus_tear.jpg) by Ciernik M, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [MRI case 3](https://commons.wikimedia.org/wiki/File:MRT_VKB-Riss_T1.jpg) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [MRI case 4](https://commons.wikimedia.org/wiki/File:MRT_Bakerzyste.jpg) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [MRI case 5](https://commons.wikimedia.org/wiki/File:Meniscofemorale_Baender_MRT_Haemarthros_Pseudotear.png) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [MRI case 6](https://commons.wikimedia.org/wiki/File:Unhappy_triad_und_Kontusion_dorsolateral_-_MRT_PDW_SPIR_sag_cor_sag_sag_001.jpg) by Hellerhoff, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

## KPIs and roadmap

Measure matched expert-label coverage and completion of study review in a learner pilot. For a research follow-up, obtain an authorised independent cohort with complete input series and reference labels, run the released checkpoint unchanged, and report results with case counts, confidence intervals and relevant subgroups. Clinical utility and classroom KPI baselines remain pending.

## References and disclosure

- Radiological Society of North America. [RSNA Knee Abnormality Detection](https://www.kaggle.com/competitions/rsna-knee-abnormality-detection/overview) and [data terms](https://www.kaggle.com/competitions/rsna-knee-abnormality-detection/rules).
- Houjing Huang and collaborators. [RSNA v76 reproduction repository](https://github.com/huanghoujing/kaggle_rsna2026_knee).
- Codex assisted with implementation and documentation. Confirm course-specific publication and disclosure requirements before submission.
