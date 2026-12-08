# Neural Network Simulator

[Live simulator](https://kehoekatherine.github.io/oxford-ai-portfolio/neural-network-simulator/) · [Training source](simulator.js) · [Research paper](https://arxiv.org/abs/1708.03788)

## Audience and hypothesis

The simulator helps learners investigate how a classifier’s decision boundary changes during training. One repeatable exercise is to reset the same dataset, train at two learning rates, and compare holdout loss after the same number of steps. A predictive baseline is the training-set class frequency, evaluated with binary cross-entropy. A formal learning-outcome evaluation, market demand evidence, and adoption KPIs remain pending.

## Model and evaluation

The browser generates 450 seeded points for a circle or XOR classification problem. The default training share is 20%. The rest form the holdout. A feed-forward network supports zero to five hidden layers, one to eight tanh units per layer, a sigmoid output, and mini-batch gradient descent. The default hidden widths are 4, 5, 7 and 2. Choose cross-entropy or mean squared error. The simulator also reports the percentage of misclassified points at a 0.5 score threshold. The interface visualises activations, signed connection weights, the decision surface, and the two losses. Data and labels are generated in the browser, with an optional label-noise control.

## Reproduce and use

Open index.html in a modern browser and select Step or Play. Change data settings or reset to repeat an exercise. No third-party runtime is required. Use node --check simulator.js to check JavaScript syntax. GitHub Pages serves the project. Revert its publishing commit to roll back.

## Attribution and research

- Smilkov, D., Carter, S., Sculley, D., Viégas, F. B., and Wattenberg, M. (2017). [Direct-Manipulation Visualization of Deep Networks](https://arxiv.org/abs/1708.03788).
- Daniel Smilkov and Shan Carter created [TensorFlow Playground](https://playground.tensorflow.org/). Their original [source](https://github.com/tensorflow/playground) is published under the [Apache License 2.0](https://github.com/tensorflow/playground/blob/master/LICENSE). This portfolio project implements its own simulator.

## Responsible use and roadmap

The site processes generated data in the browser for learning exercises. A learner pilot could measure whether users can explain observed train–holdout differences before and after using the simulator. Codex assisted with implementation and documentation.
