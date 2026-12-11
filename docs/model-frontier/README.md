# AI Model Frontier

[Open the published project](https://kehoekatherine.github.io/oxford-ai-portfolio/model-frontier/) · [Oxford AI Portfolio](https://kehoekatherine.github.io/oxford-ai-portfolio/)

## Purpose and audience

AI learners and product teams can use the project to distinguish the release record, measured capability and the serving configuration. The primary workflow is to choose a benchmark and task, compare two models, inspect provenance, and export a pinned evaluation record. Standalone leaderboards and model cards are alternatives. Demand and adoption are pending measurement.

## Research hypothesis

Visitors using the comparison matrix and export form will identify more comparability constraints than visitors given leaderboard scores alone. Test this using a counterbalanced task, a predefined checklist, and blinded scoring. Record comparison accuracy, time to shortlist and the proportion of evaluation records complete enough to rerun. Participant evaluation is pending.

## Data and evaluation

Snapshot checked 11 December 2026. The historical timeline is a filtered extract from [Epoch AI’s notable AI models CSV](https://epoch.ai/data/notable_ai_models.csv). It keeps dated rows with the public-weight, API or hosted classifications and retains the source’s licence categories. It adds six newer entries with release or model-card links. Sources may use publication dates and month precision. Coverage depends on the source’s inclusion criteria and current tracking. Epoch AI is credited under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The release-date charts show selected benchmarked model configurations. The historical v4.0 points are rounded readings from the named releases in the [Artificial Analysis State of AI report](https://artificialanalysiscdn.com/public-reports/state-of-ai-2025-year-end-highlights-artificial-analysis.pdf#page=22), with documented launch dates. The current v5.0.2 points cite individual Artificial Analysis model reports. The version selector keeps the two editions separate. The frontier is the running maximum among plotted releases. Known later public weights dates govern entry to the open-weight line. Dates with month precision appear at the middle of the known interval. The [publisher’s interactive chart](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index#score-vs-release-date) covers the broader published dataset.

The capability explorer contains a selected snapshot of eight [Artificial Analysis](https://artificialanalysis.ai/models) model reports under [Intelligence Index v5.0.2](https://artificialanalysis.ai/methodology/intelligence-benchmarking). See the individually linked reports for workload and figures. The two highlighted leaders are identified in the official comparison. Index values compare configurations in the published evaluation; equalised token budgets or identical settings would require a new test.

[LiveBench](https://livebench.ai/) release tables and weights come from its [October 14](https://livebench.ai/data/20261014/table.csv), [October 25](https://livebench.ai/data/20261025/table.csv) and [November 6](https://livebench.ai/data/20261106/table.csv) edition files. The latest edition also includes [task counts and output tokens](https://livebench.ai/data/20261106/cost.csv). These are public workload editions and can receive later model runs. Published results are [CC BY 4.0](https://github.com/LiveBench/LiveBench), credited to LiveBench. This project computes Overall only from complete-suite rows. A same-roster replay controls for model presence across editions, while score changes can still reflect workload changes. The MiniMax M4 classification reflects the [developer’s weights release status](https://www.minimax.io/blog/m4). No cross-benchmark scores are blended.

The latest LiveBench Overall and per-suite observations concern the available roster and configuration. Exact evaluation timestamps, endpoint deployments and cap settings are undisclosed for some results. No new evaluations or benchmark requests are made by the application. The gap simulation changes scores hypothetically and has no forecasting model.

## Architecture, reproduction and deployment

Static HTML and CSS use the parent portfolio stylesheet. Browser JavaScript loads two local JSON snapshots and the curated Artificial Analysis values. There is no service or dependency installation. Serve the repo with `python3 -m http.server 8000 --directory docs` and open `http://localhost:8000/model-frontier/`. GitHub Actions publishes the existing `docs/` directory. For rollback, revert the entry’s commit and let that workflow republish.

The release explorer also supports model size and training compute on logarithmic axes. Its scale data is a subset of the [Epoch AI notable models CSV](https://epoch.ai/data/notable_ai_models.csv), credited to Epoch AI under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It includes model records with a date and at least one reported scale field. Hollow points denote Epoch's speculative estimates. The optional fitted line uses the currently visible points, with the size or compute regression fitted in log space. The cutoff used for the shaded region is 1 January 2010. Model size in the comparison table follows separately linked specifications for the exact benchmarked configurations.

Dataset schemas:

- `releases.json` uses rows of date, model, developer, access, domain, source URL and source label.
- `livebench.json` holds edition-specific suite keys and weights, a model registry, score records and latest-edition detail records. Null means the source did not include the measure.
- `aa.js` contains selected public report facts with direct source links.
- `epoch-model-scale.json` holds Epoch AI model metadata and the available scale measurements.
- `intelligence-history.js` holds dated Intelligence Index chart examples and their sources.

## Responsible AI and roadmap

Check commercial rights separately from weight access. Match the task, split, settings, host and dates before drawing conclusions about deployment. The form stores entries in browser memory and generates a local export. It is intended for evaluation metadata. Planned evaluation includes measuring whether teams pin exact configurations, understand the limits of each chart and can repeat a comparison on their own workload.
