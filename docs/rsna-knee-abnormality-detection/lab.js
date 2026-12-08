"use strict";

const picker = document.getElementById("cases");
const original = document.getElementById("original-mri");
const reference = document.getElementById("reference");
const cases = [...document.querySelectorAll("#mri-references figure")];

function showCase(index) {
  const entry = cases[index];
  picker.selectedIndex = index;
  original.src = entry.querySelector("img").dataset.src;
  original.alt = `Published knee MRI, case ${index + 1} of ${cases.length}`;
  reference.replaceChildren(...Array.from(entry.querySelectorAll("details p"), item => item.cloneNode(true)));
}

cases.forEach((_, index) => picker.append(new Option(`Case ${index + 1}`, String(index))));
picker.onchange = () => showCase(picker.selectedIndex);
document.getElementById("sample").onclick = () => showCase((picker.selectedIndex + 1) % cases.length);
showCase(0);
