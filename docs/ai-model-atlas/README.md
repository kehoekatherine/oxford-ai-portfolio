# AI Model Atlas

[Open the Atlas on Oxford AI Portfolio](https://kehoekatherine.github.io/oxford-ai-portfolio/ai-model-atlas/)

## Business problem and audience

Learners and product teams need to compare approaches that differ in purpose, evidence and operational cost. The Atlas supports shortlisting, interpreting a worked example, and deciding what to test on representative data. Textbooks, research papers and package documentation are alternatives. Demand and adoption are pending measurement.

## Hypothesis and evaluation

A searchable library with worked examples and interactive controls can improve the accuracy and speed of model shortlisting compared with a static glossary. To test this, assign participants equivalent scenarios, counterbalance exposure to the two interfaces and score shortlist quality and reasoning against a predefined rubric. Report completion time, comprehension, and confidence calibration. Participant evaluation is pending.

Catalog trade-offs describe theory and design considerations. The labs use deterministic, synthetic data except for seeded exploration in the gridworld. The evidence guide links external benchmark and portfolio evaluation results with their own experimental protocols. No checkpoint is trained or evaluated on a production workload by this Atlas.

## Architecture and reproducibility

The site is static HTML, CSS and browser JavaScript. [Catalog profiles and source references](catalog.js), [maths examples](maths.js), [simulations](labs.js) and [page interactions](atlas.js) run locally in the browser. The page uses the portfolio stylesheet and ships through the existing Pages workflow. No package install, API key or build tool is needed.

Serve the repository’s `docs/` directory with `python3 -m http.server 8000 --directory docs`, then open `http://localhost:8000/ai-model-atlas/`. Check that the home page opens the Atlas, filter by a term, open a profile, change depth, compare models, try every experiment and open the linked portfolio simulator. For deployment rollback, revert the Atlas commit and let the standard workflow publish the result.

## Academic references

The catalog includes author and title credits and links to first-party papers, textbooks and model documentation. Starting points include [James et al.](https://www.statlearning.com/), [Goodfellow, Bengio and Courville](https://www.deeplearningbook.org/), [Sutton and Barto](http://incompleteideas.net/book/the-book-2nd.html), and [Vaswani et al.](https://arxiv.org/abs/1706.03762).

## Responsible use

Use candidate suggestions to plan evaluation with human review. All lab data is synthetic and does not require personal information. The Atlas sends no form entries to a server. Links to external reading and benchmarks go to their publishers. The labs simplify mechanisms, and some model families have implementations that vary by version.

## Business KPIs and roadmap

Measure shortlist rubric score, time to complete comparison, success at explaining one failure mode, and the proportion of users who identify an appropriate baseline. Establish metrics and baselines in the proposed evaluation. Prioritise usability testing with keyboard and assistive technology users, then use the findings to improve the navigation and worked examples.
