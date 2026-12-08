"use strict";

const findings = [
  ["ACL", "Anterior cruciate ligament tear"],
  ["MCL", "Medial collateral ligament tear"],
  ["Medial Meniscus", "Medial meniscal tear"],
  ["Lateral Meniscus", "Lateral meniscal tear"],
  ["Medial OA", "Medial compartment osteoarthritis"],
  ["Lateral OA", "Lateral compartment osteoarthritis"],
  ["PF OA", "Patellofemoral osteoarthritis"],
  ["Effusion", "Joint effusion"],
  ["Synovitis", "Synovitis"],
  ["Baker's", "Baker’s cyst"],
  ["Contusion", "Bone contusion"],
  ["Fracture", "Fracture"]
];

function readStudyCsv(text, reference = false) {
  // Competition exports contain identifiers, fixed column names and numeric scores.
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim());
  const fields = line => line.split(",").map(value => value.trim().replace(/^"([^"]*)"$/, "$1"));
  const headers = fields(lines.shift() || "");
  const required = ["StudyInstanceUID", ...findings.map(([key]) => key)];
  const indices = required.map(key => headers.indexOf(key));
  if (indices.includes(-1) || new Set(headers).size !== headers.length) {
    throw new Error("Use the RSNA CSV format with StudyInstanceUID and all 12 finding columns.");
  }
  const studies = new Map();
  for (const [row, line] of lines.entries()) {
    const values = fields(line);
    const id = values[indices[0]];
    if (values.length !== headers.length || !id || studies.has(id)) {
      throw new Error(`Check row ${row + 2} for missing fields or a duplicate study identifier.`);
    }
    const scores = indices.slice(1).map(index => {
      const value = values[index];
      if (reference && value === "") return null;
      if (reference ? !/^[01]$/.test(value) : !value || !Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 1) {
        throw new Error(`Invalid ${reference ? "reference label" : "model score"} on row ${row + 2}.`);
      }
      return Number(value);
    });
    studies.set(id, scores);
  }
  if (!studies.size) throw new Error("The CSV does not contain any study rows.");
  return studies;
}

function compareFindings(scores, reference) {
  const rows = findings.map(([, name], index) => {
    const score = scores[index];
    const label = reference?.[index] ?? null;
    return { name, score, label, difference: label === null ? null : Math.abs(score - label) };
  });
  const ranked = [...rows].sort((a, b) => b.score - a.score);
  const matched = rows.filter(row => row.label !== null).sort((a, b) => b.difference - a.difference);
  const unmatched = ranked.filter(row => row.label === null);
  const brier = matched.length
    ? matched.reduce((sum, row) => sum + row.difference ** 2, 0) / matched.length
    : null;
  return { ranked, matched, unmatched, brier };
}

function cohortResults(predictions, references) {
  const studies = [...predictions].filter(([id]) => references.get(id)?.some(label => label !== null));
  const rows = findings.map(([, name], index) => {
    const entries = studies.flatMap(([id, scores]) => {
      const label = references.get(id)[index];
      return label === null ? [] : [{ score: scores[index], label }];
    }).sort((a, b) => a.score - b.score);

    let present = 0;
    let absent = 0;
    let concordance = 0;
    for (let start = 0; start < entries.length;) {
      let end = start;
      let tiedPresent = 0;
      while (end < entries.length && entries[end].score === entries[start].score) {
        tiedPresent += entries[end].label;
        end++;
      }
      const tiedAbsent = end - start - tiedPresent;
      concordance += tiedPresent * (absent + tiedAbsent / 2);
      present += tiedPresent;
      absent += tiedAbsent;
      start = end;
    }
    return { name, present, absent, auc: present && absent ? concordance / (present * absent) : null };
  });
  const measured = rows.filter(row => row.auc !== null);
  const macro = measured.length ? measured.reduce((sum, row) => sum + row.auc, 0) / measured.length : null;
  return { count: studies.length, rows, measured: measured.length, macro };
}

function initialiseStudyReview() {
  const $ = id => document.getElementById(id);
  const picker = $("study-choice");
  const results = $("study-body");
  let predictions = new Map();
  let references = new Map();

  function renderCohort() {
    const panel = $("cohort-panel");
    panel.hidden = !predictions.size || !references.size;
    if (panel.hidden) return;

    const { count, rows, measured, macro } = cohortResults(predictions, references);
    const body = $("cohort-body");
    body.replaceChildren();
    body.closest("table").hidden = !count;
    const summary = $("cohort-summary");
    if (!count) {
      summary.textContent = "No study identifiers matched with usable expert labels.";
      return;
    }
    const coverage = `${count} of ${predictions.size} studies matched expert labels.`;
    summary.textContent = macro === null
      ? `${coverage} None of the findings has both positive and negative reference cases.`
      : `${coverage} Macro AUROC: ${macro.toFixed(3)} across ${measured} of 12 findings with both classes.`;
    for (const { name, present, absent, auc } of rows) {
      const row = body.insertRow();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = name;
      row.append(heading);
      row.insertCell().textContent = present;
      row.insertCell().textContent = absent;
      row.insertCell().textContent = auc === null ? "—" : auc.toFixed(3);
    }
  }

  function render() {
    renderCohort();
    results.replaceChildren();
    const scores = predictions.get(picker.value);
    $("study-table").hidden = !scores;
    if (!scores) return;
    const reference = references.get(picker.value);
    const { ranked, matched, unmatched, brier } = compareFindings(scores, reference);
    const scoreLabel = row => `${row.name} (${row.score.toFixed(3)})`;
    $("study-verdict").textContent = matched.length
      ? `Expert comparison available for ${matched.length} of 12 findings`
      : "Expert agreement cannot be determined";
    $("study-summary").textContent = matched.length
      ? `Mean squared difference (Brier score): ${brier.toFixed(3)} across matched labels. Lower is closer. Expert labels are scored as 1 for present and 0 for absent.`
      : "No expert findings matched this study. Load labels with the same StudyInstanceUID to compare.";
    const largest = matched[0];
    $("study-highlights").textContent = largest
      ? `Largest difference: ${scoreLabel(largest)}. Expert: ${largest.label ? "present" : "absent"}. Difference: ${largest.difference.toFixed(3)}.`
      : `Highest model scores: ${ranked.slice(0, 2).map(scoreLabel).join(" and ")}.`;

    for (const { name, score, label, difference } of [...matched, ...unmatched]) {
      const row = results.insertRow();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = name;
      row.append(heading);
      row.insertCell().textContent = score.toFixed(3);
      row.insertCell().textContent = label === null ? "Unavailable" : label ? "Present" : "Absent";
      row.insertCell().textContent = difference === null ? "—" : difference.toFixed(3);
    }
  }

  function showStudies(data) {
    predictions = data;
    picker.replaceChildren();
    for (const [index, id] of [...data.keys()].entries()) {
      picker.append(new Option(`Study ${index + 1}`, id));
    }
    $("study-toolbar").hidden = false;
  }


  function connect(inputId, statusId, reference) {
    $(inputId).onchange = async event => {
      const input = event.currentTarget;
      const file = input.files[0];
      if (!file) return;
      try {
        if (file.size > 5 * 1024 * 1024) throw new Error("Choose a CSV up to 5 MB.");
        const data = readStudyCsv(await file.text(), reference);
        if (input.files[0] !== file) return;
        if (reference) {
          references = data;
        } else {
          showStudies(data);
        }
        $(statusId).textContent = `Loaded ${data.size} ${reference ? "reference" : "prediction"} ${data.size === 1 ? "study" : "studies"}.`;
        render();
      } catch (error) {
        if (input.files[0] === file) $(statusId).textContent = error.message;
      }
    };
  }

  connect("study-predictions", "prediction-status", false);
  connect("study-reference", "reference-status", true);
  picker.onchange = render;
  $("study-next").onclick = () => {
    picker.selectedIndex = (picker.selectedIndex + 1) % picker.options.length;
    render();
  };
}

function initialiseFindingReview() {
  const picker = document.getElementById("finding-choice");
  const summary = document.getElementById("finding-summary");
  const bars = document.getElementById("finding-bars");
  const rows = [...document.querySelectorAll("#gold-finding-table tbody tr")];
  const testCount = Number(document.querySelector("#gold58-results > table tbody tr:last-child td").textContent);
  for (const [index, row] of rows.entries()) {
    picker.append(new Option(row.cells[0].textContent, String(index)));
  }

  function renderFinding() {
    const [name, presentText, missesText, alarmsText, auc] =
      [...rows[picker.selectedIndex].cells].map(cell => cell.textContent);
    const present = Number(presentText);
    const misses = Number(missesText);
    const alarms = Number(alarmsText);
    const absent = testCount - present;
    summary.textContent = `${name}. L34 detected ${present - misses} of ${present} expert-positive exams and correctly ruled out the finding in ${absent - alarms} of ${absent} expert-negative exams. AUROC ${auc}.`;
    bars.replaceChildren();
    for (const [label, correct, incorrect, error] of [
      ["Expert present", present - misses, misses, "missed"],
      ["Expert absent", absent - alarms, alarms, "false alarms"]
    ]) {
      const wrapper = document.createElement("div");
      const caption = document.createElement("p");
      caption.textContent = `${label} · ${correct} correct · ${incorrect} ${error}`;
      const progress = document.createElement("meter");
      progress.min = 0;
      progress.max = correct + incorrect;
      progress.value = correct;
      progress.setAttribute("aria-label", caption.textContent);
      wrapper.append(caption, progress);
      bars.append(wrapper);
    }
  }

  picker.selectedIndex = rows.findIndex(row => row.cells[0].textContent === "Lateral meniscal tear");
  picker.onchange = renderFinding;
  renderFinding();
}

if (typeof document !== "undefined") {
  initialiseStudyReview();
  initialiseFindingReview();
}
if (typeof module !== "undefined") module.exports = { readStudyCsv, compareFindings, cohortResults };
