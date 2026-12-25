"use strict";
const $ = (id) => document.getElementById(id);
const show = (message) => ($("status").textContent = message);
function element(tag, text, cls = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
}
function bind(id, fn) {
  const node = $(id);
  node.addEventListener(
    node.tagName === "FORM" ? "submit" : "click",
    async (event) => {
      event.preventDefault();
      const button = event.submitter || node;
      button.disabled = true;
      show("Working…");
      try {
        await fn();
        if ($("status").textContent === "Working…") show("");
      } catch (error) {
        show(error.message);
      } finally {
        button.disabled = false;
      }
    },
  );
}

bind("sample", () => {
  $("match").reset();
  $("cv").value =
    "Built REST APIs in Python with Flask, SQL and Git. Tested Python applications.";
  $("job").value =
    "Python developer with Flask, SQL, Docker and AWS experience. Build REST APIs.";
});
bind("match", async () => {
  $("results").replaceChildren();
  const response = await fetch("/api/compare", {
    method: "POST",
    body: new FormData($("match")),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  for (const [title, text] of [
    ["Text similarity", data.score + "%"],
    ["Skills in both", data.shared.join(", ") || "None detected"],
    ["Check your experience", data.missing.join(", ") || "No listed gaps"],
  ]) {
    const box = element("article", title);
    box.append(element("strong", text));
    $("results").append(box);
  }
  const preview = element("details", "");
  preview.append(
    element(
      "summary",
      "Review extracted text · " + data.characters + " characters",
    ),
    element("pre", data.preview + (data.characters > 1500 ? "…" : "")),
  );
  $("results").append(preview);
});
