// Built by @frenkiofficial — https://github.com/frenkiofficial
// Pure extraction logic first (testable in Node), DOM wiring at the bottom.
// Every top-level name here is prefixed SM_ so it can never clash with data.js.

function SM_countWords(text) {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  return words.length;
}

function SM_splitSentences(text) {
  const out = [];
  (text || "").split("\n").forEach(function (line) {
    line = line.replace(/^\s*(DECISION|ACTION):\s*/i, "").trim();
    if (/^(date|attendees|next meeting|client kickoff)/i.test(line)) return;
    line.split(/(?<=[.!?])\s+/).forEach(function (s) {
      s = s.trim();
      if (s.length > 40) out.push(s);
    });
  });
  return out;
}

function SM_extractDecisions(text) {
  const found = [];
  (text || "").split("\n").forEach(function (line) {
    const m = line.match(/^\s*DECISION:\s*(.+)$/i);
    if (m) found.push(m[1].trim());
  });
  if (found.length === 0) {
    // Fallback: lines that state something was agreed or approved.
    (text || "").split("\n").forEach(function (line) {
      const m = line.match(/^\s*(?:It was )?(?:agreed|decided|approved|confirmed)\b[:\s]*(.+)$/i);
      if (m && m[1].trim().length > 15) found.push(m[1].trim());
    });
  }
  return found.length ? found : MEETING_DATA.fallbackDecisions.slice();
}

function SM_extractActions(text) {
  const found = [];
  (text || "").split("\n").forEach(function (line) {
    const m = line.match(/^\s*ACTION:\s*(\w+)\s+will\s+(.+?)\s+by\s+([A-Z][a-z]{2,8}\s+\d{1,2})\.?\s*$/i);
    if (m) {
      found.push({ owner: m[1], task: m[2].trim(), due: m[3], done: false });
      return;
    }
    const m2 = line.match(/^\s*ACTION:\s*(\w+)\s+will\s+(.+?)\.?\s*$/i);
    if (m2) found.push({ owner: m2[1], task: m2[2].trim(), due: "No date set", done: false });
  });
  return found.length ? found : MEETING_DATA.fallbackActions.map(function (a) {
    return { owner: a.owner, task: a.task, due: a.due, done: false };
  });
}

function SM_extractKeywords(text, limit) {
  const counts = {};
  const stop = {};
  MEETING_DATA.stopwords.forEach(function (w) { stop[w] = true; });
  (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).forEach(function (w) {
    if (w.length > 3 && !stop[w]) counts[w] = (counts[w] || 0) + 1;
  });
  return Object.keys(counts)
    .map(function (w) { return { word: w, count: counts[w] }; })
    .sort(function (a, b) { return b.count - a.count || a.word.localeCompare(b.word); })
    .slice(0, limit || 8);
}

function SM_summarize(text) {
  const sentences = SM_splitSentences(text);
  const scored = sentences.map(function (s, i) {
    let score = 0;
    const low = s.toLowerCase();
    MEETING_DATA.summaryKeywords.forEach(function (k) {
      if (low.indexOf(k) !== -1) score += 1;
    });
    if (/decisi|deadline|budget|launch/i.test(s)) score += 2;
    return { sentence: s, score: score, index: i };
  });
  scored.sort(function (a, b) { return b.score - a.score || a.index - b.index; });
  const picked = scored.slice(0, 4).sort(function (a, b) { return a.index - b.index; });
  const summary = picked.map(function (p) { return p.sentence; }).join(" ");

  const participants = MEETING_DATA.participants.filter(function (p) {
    const first = p.name.split(" ")[0];
    return text.indexOf(first) !== -1 || text.indexOf(p.name) !== -1;
  });

  return {
    summary: summary,
    decisions: SM_extractDecisions(text),
    actions: SM_extractActions(text),
    keywords: SM_extractKeywords(text, 8),
    participants: participants.length ? participants : MEETING_DATA.participants.slice(),
    wordCount: SM_countWords(text),
    sentenceCount: sentences.length
  };
}

function SM_formatPlainText(result) {
  const lines = [];
  lines.push(MEETING_DATA.title);
  lines.push(MEETING_DATA.meetingMeta);
  lines.push("");
  lines.push("SUMMARY");
  lines.push(result.summary);
  lines.push("");
  lines.push("KEY DECISIONS");
  result.decisions.forEach(function (d, i) { lines.push((i + 1) + ". " + d); });
  lines.push("");
  lines.push("ACTION ITEMS");
  result.actions.forEach(function (a) {
    lines.push("- [" + (a.done ? "x" : " ") + "] " + a.owner + ": " + a.task + " (due " + a.due + ")");
  });
  lines.push("");
  lines.push("PARTICIPANTS");
  result.participants.forEach(function (p) { lines.push("- " + p.name + " — " + p.role + ", " + p.org); });
  lines.push("");
  lines.push("KEYWORDS: " + result.keywords.map(function (k) { return k.word; }).join(", "));
  return lines.join("\n");
}

// ---- App state (single prefixed object, no stray globals) ----
const SM_state = { result: null, filter: "all" };

// ---- DOM wiring (skipped in Node, where document is undefined) ----
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("DOMContentLoaded", function () {
    const SM_notes = document.getElementById("smNotes");
    const SM_wordCount = document.getElementById("smWordCount");
    const SM_results = document.getElementById("smResults");
    const SM_empty = document.getElementById("smEmpty");
    const SM_summaryEl = document.getElementById("smSummary");
    const SM_decisionsEl = document.getElementById("smDecisions");
    const SM_actionsEl = document.getElementById("smActions");
    const SM_keywordsEl = document.getElementById("smKeywords");
    const SM_participantsEl = document.getElementById("smParticipants");
    const SM_progressBar = document.getElementById("smProgressBar");
    const SM_progressText = document.getElementById("smProgressText");
    const SM_ownerFilter = document.getElementById("smOwnerFilter");
    const SM_copyBtn = document.getElementById("smCopyBtn");
    const SM_copyNote = document.getElementById("smCopyNote");

    function SM_updateCount() {
      const n = SM_countWords(SM_notes.value);
      SM_wordCount.textContent = n + (n === 1 ? " word" : " words") + " · " + SM_notes.value.length + " characters";
    }

    function SM_renderProgress() {
      if (!SM_state.result) return;
      const actions = SM_state.result.actions;
      const done = actions.filter(function (a) { return a.done; }).length;
      const pct = actions.length ? Math.round((done / actions.length) * 100) : 0;
      SM_progressBar.style.width = pct + "%";
      SM_progressText.textContent = done + " of " + actions.length + " done · " + pct + "%";
    }

    function SM_renderActions() {
      if (!SM_state.result) return;
      const filter = SM_state.filter;
      SM_actionsEl.innerHTML = "";
      SM_state.result.actions.forEach(function (a, i) {
        if (filter !== "all" && a.owner !== filter) return;
        const li = document.createElement("li");
        li.className = "action-item" + (a.done ? " done" : "");
        const label = document.createElement("label");
        const box = document.createElement("input");
        box.type = "checkbox";
        box.checked = a.done;
        box.addEventListener("change", function () {
          a.done = box.checked;
          SM_renderActions();
          SM_renderProgress();
        });
        const text = document.createElement("span");
        text.innerHTML = "<strong>" + a.owner + ":</strong> " + a.task +
          ' <span class="due">Due ' + a.due + "</span>";
        label.appendChild(box);
        label.appendChild(text);
        li.appendChild(label);
        SM_actionsEl.appendChild(li);
      });
      if (!SM_actionsEl.children.length) {
        SM_actionsEl.innerHTML = '<li class="muted">No action items for this owner.</li>';
      }
    }

    function SM_render(result) {
      SM_state.result = result;
      SM_empty.style.display = "none";
      SM_results.style.display = "block";
      SM_summaryEl.textContent = result.summary;
      SM_decisionsEl.innerHTML = "";
      result.decisions.forEach(function (d) {
        const li = document.createElement("li");
        li.textContent = d;
        SM_decisionsEl.appendChild(li);
      });
      SM_keywordsEl.innerHTML = "";
      result.keywords.forEach(function (k) {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.textContent = k.word + " ×" + k.count;
        SM_keywordsEl.appendChild(chip);
      });
      SM_participantsEl.innerHTML = "";
      result.participants.forEach(function (p) {
        const chip = document.createElement("span");
        chip.className = "chip person";
        chip.textContent = p.name + " · " + p.role;
        SM_participantsEl.appendChild(chip);
      });
      SM_ownerFilter.innerHTML = '<option value="all">All owners</option>';
      const owners = [];
      result.actions.forEach(function (a) {
        if (owners.indexOf(a.owner) === -1) owners.push(a.owner);
      });
      owners.forEach(function (o) {
        const opt = document.createElement("option");
        opt.value = o;
        opt.textContent = o;
        SM_ownerFilter.appendChild(opt);
      });
      SM_ownerFilter.value = "all";
      SM_state.filter = "all";
      SM_renderActions();
      SM_renderProgress();
    }

    document.getElementById("smLoadSample").addEventListener("click", function () {
      SM_notes.value = MEETING_DATA.sampleNotes;
      SM_updateCount();
      SM_notes.focus();
    });

    document.getElementById("smClear").addEventListener("click", function () {
      SM_notes.value = "";
      SM_updateCount();
      SM_results.style.display = "none";
      SM_empty.style.display = "block";
      SM_state.result = null;
    });

    document.getElementById("smSummarize").addEventListener("click", function () {
      const text = SM_notes.value.trim();
      if (text.length < 50) {
        SM_empty.style.display = "block";
        SM_empty.textContent = "Please paste at least a few sentences of meeting notes first — or click “Load sample notes”.";
        SM_results.style.display = "none";
        return;
      }
      SM_render(SM_summarize(text));
      SM_results.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    SM_ownerFilter.addEventListener("change", function () {
      SM_state.filter = SM_ownerFilter.value;
      SM_renderActions();
    });

    SM_copyBtn.addEventListener("click", function () {
      if (!SM_state.result) return;
      const text = SM_formatPlainText(SM_state.result);
      function done() { SM_copyNote.textContent = "Copied to clipboard."; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          SM_copyNote.textContent = "Copy failed — select the text manually.";
        });
      } else {
        SM_copyNote.textContent = "Clipboard not available in this browser.";
      }
    });

    document.getElementById("smExportBtn").addEventListener("click", function () {
      if (!SM_state.result) return;
      const blob = new Blob([SM_formatPlainText(SM_state.result)], { type: "text/plain" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "meeting-summary.txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
    });

    SM_notes.addEventListener("input", SM_updateCount);
    SM_updateCount();
  });
}
