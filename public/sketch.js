// ZUFRASI DICTIONARY
// CREATED BY RULLY SHABARA 

let csvData;
let baseDictionary = {};
let customDictionary = {};
let dictionary = {};
const CUSTOM_STORAGE_KEY = "zufrasi_custom_dictionary_v1";

let inputBox;
let outputBox;
let legendBar;
let copyButton;
let exportCustomBtn;
let customOutputBox;
let customFontOutputParagraph;
let downloadControls;
let downloadButton;
let pngColorSelect;
let customWordModal;
let editOrigInput;
let editZufInput;
let editMeaningInput;
let lastTranslatedPlainText = "";

let conversionInputBox;
let conversionOutputBox;
let conversionButton;

function convertToZufrasi(word) {
  word = word.toUpperCase();
  let result = '';
  let i = 0;
  while (i < word.length) {
    if (i < word.length - 1) {
      let twoChars = word.substr(i, 2);
      if (twoChars === "NG") {
        result += "D";
        i += 2;
        continue;
      } else if (twoChars === "NY") {
        result += "T";
        i += 2;
        continue;
      } else if (twoChars === "KH") {
        result += "F";
        i += 2;
        continue;
      } else if (twoChars === "SY") {
        result += "L";
        i += 2;
        continue;
      }
    }
    
    let c = word[i];
    if ("AIUEO".includes(c)) {
      result += c;
    } else {
      switch (c) {
        case 'B': result += 'N'; break;
        case 'C': result += 'R'; break;
        case 'D': result += 'SY'; break;
        case 'F': result += 'Y'; break;
        case 'G': result += 'C'; break;
        case 'H': result += 'NY'; break;
        case 'J': result += 'G'; break;
        case 'K': result += 'NG'; break;
        case 'L': result += 'S'; break;
        case 'M': result += 'W'; break;
        case 'N': result += 'KH'; break;
        case 'P': result += 'J'; break;
        case 'R': result += 'K'; break;
        case 'S': result += 'H'; break;
        case 'T': result += 'M'; break;
        case 'W': result += 'B'; break;
        case 'Y': result += 'Z'; break;
        case 'Z': result += 'P'; break;
        default: result += c;
      }
    }
    i++;
  }

  // Remove final SY, W, H, F, G, or Y
  let endings = ["SY", "W", "H", "F", "G", "Y"];
  for (let ending of endings) {
    if (result.endsWith(ending)) {
      result = result.slice(0, -ending.length);
      break;
    }
  }

  return result;
}

function loadCustomStorage() {
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    if (raw) customDictionary = JSON.parse(raw) || {};
  } catch (e) {
    customDictionary = {};
  }
}

function saveCustomStorage() {
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(customDictionary));
  } catch (e) {}
  rebuildDictionary();
}

function rebuildDictionary() {
  dictionary = { ...baseDictionary };
  Object.keys(customDictionary).forEach(k => {
    dictionary[k] = { ...customDictionary[k], isCustom: true };
  });
  if (exportCustomBtn) {
    const count = Object.keys(customDictionary).length;
    if (count > 0) {
      exportCustomBtn.html(`Export Custom (${count})`);
      exportCustomBtn.show();
    } else {
      exportCustomBtn.hide();
    }
  }
}

function preload() {
  try {
    csvData = loadStrings("Kamus Zugrafi V04.csv");
    customFont = loadFont("zugrafi3.otf");
  } catch (error) {
    console.error("Error loading files:", error);
    showNotification("Error loading dictionary file. Please check the console for details.");
  }
}

function setup() {
  noCanvas();

  // Parse CSV
  let headers = csvData[0].split(",");
  for (let i = 1; i < csvData.length; i++) {
    let line = csvData[i].split(",");
    if (line.length < 2) continue;
    
    let entry = {
      zufrasi: line[1] ? line[1].trim() : "",
      english: line[0] ? line[0].trim() : "",
      indonesian: line[0] ? line[0].trim() : "",
      verbForm: line[2] ? line[2].trim() : "",
      activeVerbEng: line[7] ? line[7].trim() : "",
      activeVerbInd: line[8] ? line[8].trim() : "",
      passiveVerb: line[3] ? line[3].trim() : "",
      passiveVerbEng: line[9] ? line[9].trim() : "",
      passiveVerbInd: line[10] ? line[10].trim() : "",
      nounObject: line[4] ? line[4].trim() : "",
      objectNounEng: line[11] ? line[11].trim() : "",
      objectNounInd: line[12] ? line[12].trim() : "",
      nounProcess: line[5] ? line[5].trim() : "",
      processNounEng: line[13] ? line[13].trim() : "",
      processNounInd: line[14] ? line[14].trim() : "",
      pluralForm: line[6] ? line[6].trim() : "",
      relatedWords: line[15] ? line[15].trim() : "",
      usageExamples: line[16] ? line[16].trim() : ""
    };

    line.forEach((cell, index) => {
      if (cell) {
        let words = cell.split("/")
                       .map(w => w.trim().toLowerCase())
                       .filter(w => w);
        words.forEach(word => {
          if (word) {
            let customEntry = {...entry};
            if (index === 7 || index === 8) {
              customEntry.zufrasi = entry.verbForm;
            } else if (index === 9 || index === 10) {
              customEntry.zufrasi = entry.passiveVerb;
            } else if (index === 11 || index === 12) {
              customEntry.zufrasi = entry.nounObject;
            } else if (index === 13 || index === 14) {
              customEntry.zufrasi = entry.nounProcess;
            }
            baseDictionary[word.toLowerCase()] = customEntry;
          }
        });
      }
    });
  }

  let inputContainer = createDiv();
  inputContainer.addClass("input-container");

  inputBox = createElement("textarea");
  inputBox.attribute("rows", "2");
  inputBox.attribute("placeholder", "Enter Indonesian / English / Zufrasi word or paragraph...");
  inputBox.input(onInput);
  inputBox.parent(inputContainer);

  let toolbar = createDiv();
  toolbar.addClass("input-toolbar");
  toolbar.parent(inputContainer);

  let toolbarLeft = createDiv();
  toolbarLeft.addClass("toolbar-left");
  toolbarLeft.parent(toolbar);

  let addCustomBtn = createButton("+ Add / Edit Word");
  addCustomBtn.addClass("clear-button");
  addCustomBtn.mousePressed(() => {
    const trimmed = inputBox.value().trim();
    const single = (!/\s/.test(trimmed) && /^[A-Za-z]+$/.test(trimmed)) ? trimmed : "";
    openWordEditor(single, single ? convertToZufrasi(single) : "", "");
  });
  addCustomBtn.parent(toolbarLeft);

  exportCustomBtn = createButton("Export Custom (0)");
  exportCustomBtn.addClass("clear-button");
  exportCustomBtn.mousePressed(exportCustomWords);
  exportCustomBtn.parent(toolbarLeft);
  exportCustomBtn.hide();

  let toolbarRight = createDiv();
  toolbarRight.addClass("toolbar-left");
  toolbarRight.parent(toolbar);

  copyButton = createButton("Copy Zufrasi");
  copyButton.addClass("clear-button");
  copyButton.mousePressed(copyPlainZufrasi);
  copyButton.parent(toolbarRight);
  copyButton.hide();

  let clearButton = createButton("Clear");
  clearButton.addClass("clear-button");
  clearButton.mousePressed(clearBoxes);
  clearButton.parent(toolbarRight);

  customWordModal = createDiv();
  customWordModal.addClass("inline-editor");
  customWordModal.parent(inputContainer);
  customWordModal.hide();
  customWordModal.html(`
    <label for="editOrigInput">Indonesian / English Word</label>
    <input type="text" id="editOrigInput" placeholder="e.g. tanah or customword" />
    <label for="editZufInput">Zufrasi Word</label>
    <input type="text" id="editZufInput" placeholder="Auto-converted or custom Zufrasi" />
    <label for="editMeaningInput">Meaning / Notes (optional)</label>
    <input type="text" id="editMeaningInput" placeholder="e.g. earth, soil" />
    <div class="editor-actions">
      <button type="button" id="saveLocalWordBtn" class="btn-save">Save to My Dictionary</button>
      <button type="button" id="submitOfficialWordBtn" class="btn-submit">Submit for Official Review</button>
      <button type="button" id="cancelEditBtn" class="btn-secondary">Cancel</button>
    </div>
  `);

  editOrigInput = document.getElementById("editOrigInput");
  editZufInput = document.getElementById("editZufInput");
  editMeaningInput = document.getElementById("editMeaningInput");

  editOrigInput.addEventListener("input", () => {
    const val = editOrigInput.value.trim();
    if (val && !dictionary[val.toLowerCase()]) {
      editZufInput.value = convertToZufrasi(val);
    }
  });
  document.getElementById("saveLocalWordBtn").addEventListener("click", () => {
    saveWordToLocal(editOrigInput.value, editZufInput.value, editMeaningInput.value);
  });
  document.getElementById("submitOfficialWordBtn").addEventListener("click", () => {
    if (!editOrigInput.value.trim()) {
      showNotification("Please enter a word first.");
      return;
    }
    submitWord(editOrigInput.value.trim(), editZufInput.value.trim() || convertToZufrasi(editOrigInput.value.trim()));
    customWordModal.hide();
  });
  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    customWordModal.hide();
  });

  outputBox = createDiv();
  outputBox.addClass("translation-display");
  outputBox.attribute("data-placeholder", "Zufrasi Translation...");
  outputBox.parent(inputContainer);

  legendBar = createDiv();
  legendBar.addClass("legend-bar");
  legendBar.parent(inputContainer);
  legendBar.html(`
    <div class="legend-items">
      <span><span class="legend-dot" style="background:#ffffff;"></span>Dictionary</span>
      <span><span class="legend-dot" style="background:#6ee7b7;"></span>Your Custom Edit</span>
      <span><span class="legend-dot" style="background:#fbbf24;"></span>Not in Dictionary (Auto-Rule — click to edit)</span>
    </div>
  `);
  legendBar.hide();

  customFontOutputParagraph = createP("");
  customFontOutputParagraph.parent(inputContainer);
  customFontOutputParagraph.hide();

  downloadControls = createDiv();
  downloadControls.addClass("download-controls");
  downloadControls.parent(inputContainer);
  downloadControls.hide();

  pngColorSelect = createSelect();
  pngColorSelect.option("White text (PNG)", "#ffffff");
  pngColorSelect.option("Black text (PNG)", "#000000");
  pngColorSelect.option("Match Preview Colors (PNG)", "preview");
  pngColorSelect.parent(downloadControls);

  downloadButton = createButton("Download Zugrafi as Transparent PNG");
  downloadButton.parent(downloadControls);
  downloadButton.mousePressed(downloadCustomText);

  customOutputBox = createDiv();
  customOutputBox.addClass("output-text");
  customOutputBox.parent(inputContainer);
  customOutputBox.hide();

  loadCustomStorage();
  rebuildDictionary();
}

function autoResizeTextarea(el) {
  if (!el) return;
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 220) + "px";
}

function clearBoxes() {
  inputBox.value("");
  outputBox.html("");
  lastTranslatedPlainText = "";
  inputBox.elt.style.height = "auto";
  legendBar.hide();
  copyButton.hide();
  customFontOutputParagraph.html("");
  customFontOutputParagraph.removeClass("custom-font");
  customFontOutputParagraph.hide();
  customOutputBox.html("");
  customOutputBox.hide();
  downloadControls.hide();
}

function copyPlainZufrasi() {
  if (!lastTranslatedPlainText) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lastTranslatedPlainText).then(() => {
      showNotification("Copied Zufrasi text!");
    }).catch(() => {});
  }
}

function exportCustomWords() {
  const rows = ["Word,Zufrasi,Meaning"];
  Object.keys(customDictionary).forEach(k => {
    const e = customDictionary[k];
    rows.push(`"${k.replace(/"/g, '""')}","${(e.zufrasi || '').replace(/"/g, '""')}","${(e.english || '').replace(/"/g, '""')}"`);
  });
  const blob = new Blob([rows.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "my-zufrasi-words.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function deriveGrammar(root) {
  const r = root.toLowerCase();
  const endsWithVowel = /[aeiou]$/i.test(r);
  return {
    verbForm:    `a${r}`,
    passiveVerb: `ka${r}`,
    nounObject:  r + (endsWithVowel ? 'la' : 'a'),
    nounProcess: r + (endsWithVowel ? 'na' : 'ana'),
    pluralForm:  r + (endsWithVowel ? 'ha' : 'aha')
  };
}

function openWordEditor(originalWord, suggestedZufrasi, meaning) {
  const key = (originalWord || "").trim().toLowerCase();
  const existing = dictionary[key];
  editOrigInput.value = originalWord || "";
  editZufInput.value = suggestedZufrasi || (existing ? existing.zufrasi : (key ? convertToZufrasi(key) : ""));
  editMeaningInput.value = meaning || (existing ? existing.english : "");
  customWordModal.show();
  editZufInput.focus();
}

function saveWordToLocal(originalWord, zufrasiWord, meaning) {
  const key = originalWord.trim().toLowerCase();
  const z = zufrasiWord.trim().toUpperCase();
  if (!key || !z) {
    showNotification("Please enter both the original word and the Zufrasi word.");
    return;
  }
  const derived = deriveGrammar(z);
  customDictionary[key] = {
    zufrasi: z,
    english: meaning.trim() || originalWord.trim(),
    indonesian: meaning.trim() || originalWord.trim(),
    verbForm: derived.verbForm,
    passiveVerb: derived.passiveVerb,
    nounObject: derived.nounObject,
    nounProcess: derived.nounProcess,
    pluralForm: derived.pluralForm,
    isCustom: true
  };
  saveCustomStorage();
  customWordModal.hide();
  showNotification(`Saved "${key}" -> "${z}" to your dictionary!`);
  onInput();
}

function resetCustomWord(originalWord) {
  const key = originalWord.trim().toLowerCase();
  if (customDictionary[key]) {
    delete customDictionary[key];
    saveCustomStorage();
    showNotification(`Reset "${key}" to default.`);
    onInput();
  }
}

function translateParagraphToZufrasi(text) {
  const tokens = text.match(/[A-Za-z]+|[^A-Za-z]+/g) || [];
  let dictCount = 0;
  let customCount = 0;
  let ruleCount = 0;
  const convertedWords = [];
  const plainParts = [];
  const htmlParts = [];

  tokens.forEach(token => {
    if (/^[A-Za-z]+$/.test(token)) {
      const lower = token.toLowerCase();
      if (dictionary[lower]) {
        const entry = dictionary[lower];
        const rawZufrasi = entry.zufrasi || "";
        const primary = (rawZufrasi.includes("/") ? rawZufrasi.split("/")[0].trim() : rawZufrasi).toUpperCase();
        plainParts.push(primary);
        if (entry.isCustom) {
          customCount++;
          htmlParts.push(`<span class="word-custom" title="Custom edited/added: ${escapeHtml(token)} -> ${escapeHtml(primary)}" onclick="openWordEditor('${escapeHtml(token)}', '${escapeHtml(primary)}')">${escapeHtml(primary)}</span>`);
        } else {
          dictCount++;
          htmlParts.push(`<span class="word-dict" title="Dictionary: ${escapeHtml(token)} -> ${escapeHtml(primary)}">${escapeHtml(primary)}</span>`);
        }
      } else {
        ruleCount++;
        const converted = convertToZufrasi(token);
        convertedWords.push({ original: token, zufrasi: converted });
        plainParts.push(converted);
        htmlParts.push(`<span class="word-rule" title="Not in dictionary (auto-rule): click to edit or add '${escapeHtml(token)}'" onclick="openWordEditor('${escapeHtml(token)}', '${escapeHtml(converted)}')">${escapeHtml(converted)}</span>`);
      }
    } else {
      plainParts.push(token);
      htmlParts.push(escapeHtml(token));
    }
  });

  return {
    translatedText: plainParts.join("").trim(),
    translatedHtml: htmlParts.join("").trim(),
    totalWords: dictCount + customCount + ruleCount,
    dictCount,
    customCount,
    ruleCount,
    convertedWords
  };
}

function renderOutputs(plainText, htmlContent) {
  lastTranslatedPlainText = plainText;
  outputBox.html(htmlContent);
  legendBar.show();
  copyButton.show();

  customFontOutputParagraph.html(htmlContent);
  customFontOutputParagraph.addClass("custom-font");
  customFontOutputParagraph.show();
  downloadControls.show();
}

function onInput() {
  autoResizeTextarea(inputBox.elt);
  let rawText = inputBox.value();
  let trimmed = rawText.trim();

  if (!trimmed) {
    clearBoxes();
    return;
  }

  let isSingleWord = !/\s/.test(trimmed) && /^[A-Za-z]+$/.test(trimmed);

  if (isSingleWord) {
    let inputText = trimmed.toLowerCase();
    if (dictionary[inputText]) {
      let entry = dictionary[inputText];
      const root = (entry.zufrasi.includes("/") ? entry.zufrasi.split("/")[0].trim() : entry.zufrasi);
      const cls = entry.isCustom ? "word-custom" : "word-dict";
      renderOutputs(entry.zufrasi.toUpperCase(), `<span class="${cls}">${escapeHtml(entry.zufrasi.toUpperCase())}</span>`);

      const derived = deriveGrammar(root);
      const verbForm    = entry.verbForm    || derived.verbForm;
      const passiveVerb = entry.passiveVerb || derived.passiveVerb;
      const nounObject  = entry.nounObject  || derived.nounObject;
      const nounProcess = entry.nounProcess || derived.nounProcess;
      const pluralForm  = entry.pluralForm  || derived.pluralForm;
      
      let translations = `
        <div class="translation-group">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div>
              <b>Zufrasi Root:</b> ${escapeHtml(root.toUpperCase())} ${entry.isCustom ? '<span style="color:#6ee7b7;font-size:11px;">(Custom)</span>' : ''}<br>
              <b>Meaning (IND/ENG):</b> ${escapeHtml(entry.english)}
            </div>
            <div style="display:flex; gap:6px;">
              <button type="button" class="small-button" onclick="openWordEditor('${escapeHtml(trimmed)}', '${escapeHtml(root)}', '${escapeHtml(entry.english)}')">Edit Word</button>
              ${entry.isCustom ? `<button type="button" class="small-button" onclick="resetCustomWord('${escapeHtml(trimmed)}')">Reset</button>` : ''}
            </div>
          </div>
        </div>
        <div class="translation-group">
          <div class="row-flex">
            <div>
              <b>Active Verb:</b> ${escapeHtml(verbForm.toUpperCase())}
              <button class="small-button" onclick="showCustomFont('${escapeHtml(verbForm)}', 'activeVerb')">Show Font</button>
            </div>
            <div id="activeVerb" class="custom-font-display"></div>
          </div>
          ${entry.activeVerbEng ? `<b>Active Verb Eng:</b> ${escapeHtml(entry.activeVerbEng)}<br>` : ''}
          ${entry.activeVerbInd ? `<b>Active Verb Ind:</b> ${escapeHtml(entry.activeVerbInd)}` : ''}
        </div>
        <div class="translation-group">
          <div class="row-flex">
            <div>
              <b>Passive Verb:</b> ${escapeHtml(passiveVerb.toUpperCase())}
              <button class="small-button" onclick="showCustomFont('${escapeHtml(passiveVerb)}', 'passiveVerb')">Show Font</button>
            </div>
            <div id="passiveVerb" class="custom-font-display"></div>
          </div>
          ${entry.passiveVerbEng ? `<b>Passive Verb Eng:</b> ${escapeHtml(entry.passiveVerbEng)}<br>` : ''}
          ${entry.passiveVerbInd ? `<b>Passive Verb Ind:</b> ${escapeHtml(entry.passiveVerbInd)}` : ''}
        </div>
        <div class="translation-group">
          <div class="row-flex">
            <div>
              <b>Object Noun:</b> ${escapeHtml(nounObject.toUpperCase())}
              <button class="small-button" onclick="showCustomFont('${escapeHtml(nounObject)}', 'objectNoun')">Show Font</button>
            </div>
            <div id="objectNoun" class="custom-font-display"></div>
          </div>
          ${entry.objectNounEng ? `<b>Object Noun Eng:</b> ${escapeHtml(entry.objectNounEng)}<br>` : ''}
          ${entry.objectNounInd ? `<b>Object Noun Ind:</b> ${escapeHtml(entry.objectNounInd)}` : ''}
        </div>
        <div class="translation-group">
          <div class="row-flex">
            <div>
              <b>Process Noun:</b> ${escapeHtml(nounProcess.toUpperCase())}
              <button class="small-button" onclick="showCustomFont('${escapeHtml(nounProcess)}', 'processNoun')">Show Font</button>
            </div>
            <div id="processNoun" class="custom-font-display"></div>
          </div>
          ${entry.processNounEng ? `<b>Process Noun Eng:</b> ${escapeHtml(entry.processNounEng)}<br>` : ''}
          ${entry.processNounInd ? `<b>Process Noun Ind:</b> ${escapeHtml(entry.processNounInd)}` : ''}
        </div>
        <div class="translation-group">
          <div class="row-flex">
            <div>
              <b>Plural Form:</b> ${escapeHtml(pluralForm.toUpperCase())}
              <button class="small-button" onclick="showCustomFont('${escapeHtml(pluralForm)}', 'pluralForm')">Show Font</button>
            </div>
            <div id="pluralForm" class="custom-font-display"></div>
          </div>
        </div>
        ${entry.relatedWords ? `<div class="translation-group"><b>Related Words:</b> ${escapeHtml(entry.relatedWords)}</div>` : ''}
        ${entry.usageExamples ? `<div class="translation-group"><b>Usage Examples:</b> ${escapeHtml(entry.usageExamples)}</div>` : ''}
      `;
      
      customOutputBox.html(translations);
      customOutputBox.style("font-family", "Helvetica");
      customOutputBox.show();
    } else {
      let converted = convertToZufrasi(inputText);
      const htmlSpan = `<span class="word-rule" title="Not in dictionary (auto-rule)" onclick="openWordEditor('${escapeHtml(trimmed)}', '${escapeHtml(converted)}')">${escapeHtml(converted)}</span>`;
      renderOutputs(converted, htmlSpan);
      
      let submissionAndGrammarInfo = `
        <div class="submission-message">
          <p style="margin:0 0 8px;">This word is not in the official Zufrasi database yet. Conversion rules were applied automatically (highlighted in amber).</p>
          <div class="editor-actions">
            <button type="button" onclick="openWordEditor('${escapeHtml(trimmed)}', '${escapeHtml(converted)}')" class="btn-save">Edit / Add to My Dictionary</button>
            <button type="button" onclick="submitWord('${escapeHtml(inputText)}', '${escapeHtml(converted)}')" class="btn-submit">Submit word for review</button>
          </div>
        </div>
        <div class="translation-group">
          <div class="row-flex">
            <div>
              <b>Zufrasi Root:</b> ${escapeHtml(converted)}
              <button class="small-button" onclick="showCustomFont('${escapeHtml(converted)}', 'convertedRoot')">Show Font</button>
            </div>
            <div id="convertedRoot" class="custom-font-display"></div>
          </div>
        </div>
      `;
      customOutputBox.html(submissionAndGrammarInfo);
      customOutputBox.show();
    }
  } else {
    const result = translateParagraphToZufrasi(rawText);
    renderOutputs(result.translatedText, result.translatedHtml);

    let summaryHtml = `
      <div class="translation-group">
        <b>Paragraph Mode:</b> ${result.totalWords} word${result.totalWords === 1 ? '' : 's'}<br>
        <b>Dictionary Matched:</b> ${result.dictCount}${result.customCount ? ` (+${result.customCount} custom)` : ''}<br>
        <b>Not in Dictionary (Auto-Rule):</b> <span style="color:#fbbf24;">${result.ruleCount}</span>
      </div>
    `;

    if (result.convertedWords.length > 0) {
      const seen = new Set();
      const uniqueConverted = result.convertedWords.filter(item => {
        const key = item.original.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      const rowsHtml = uniqueConverted.slice(0, 15).map(item => `
        <div class="missing-word-row">
          <div class="missing-word-label">
            <span>${escapeHtml(item.original)}</span> &rarr;
            <span style="color:#fbbf24; font-weight:bold;">${escapeHtml(item.zufrasi)}</span>
          </div>
          <div class="missing-word-actions">
            <button type="button" class="btn-save" onclick="openWordEditor('${escapeHtml(item.original)}', '${escapeHtml(item.zufrasi)}')">Edit / Add</button>
            <button type="button" class="btn-submit" onclick="submitWord('${escapeHtml(item.original)}', '${escapeHtml(item.zufrasi)}')">Submit</button>
          </div>
        </div>
      `).join("");
      const moreNote = uniqueConverted.length > 15 ? `<p style="font-size:11px;color:#888;margin:6px 0 0;">Showing 15 of ${uniqueConverted.length} unrecorded words. Click any amber word above to edit.</p>` : "";
      summaryHtml += `
        <div class="translation-group">
          <b>Words Not in Dictionary:</b>
          ${rowsHtml}
          ${moreNote}
        </div>
      `;
    }

    customOutputBox.html(summaryHtml);
    customOutputBox.style("font-family", "Helvetica");
    customOutputBox.show();
  }
}

function showCustomFont(text, elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = text.toUpperCase();
    element.style.display = 'inline-block';
  }
}

function submitWord(originalWord, zufrasiWord) {
  const word = zufrasiWord.toLowerCase();
  const endsWithVowel = /[aeiou]$/i.test(word);
  
  const submission = {
    originalWord,
    zufrasiWord,
    verbForm: `a${word}`,
    activeVerbEng: `to ${originalWord}`,
    activeVerbInd: originalWord.match(/^[aeiou]/i) ? 
      `meng${originalWord}` : 
      `me${originalWord}`,
    passiveVerb: `ka${word}`,
    passiveVerbEng: `to be ${originalWord}${originalWord.match(/e$/i) ? 'd' : 'ed'}`,
    passiveVerbInd: `di${originalWord}kan`,
    nounObject: word + (endsWithVowel ? 'la' : 'a'),
    objectNounEng: `the ${originalWord}`,
    objectNounInd: originalWord.match(/^[aeiou]/i) ?
      `peng${originalWord}an` :
      `pe${originalWord}an`,
    nounProcess: word + (endsWithVowel ? 'na' : 'ana'),
    processNounEng: `the process of ${originalWord}ing`,
    processNounInd: originalWord.match(/^[aeiou]/i) ?
      `peng${originalWord}an` :
      `pe${originalWord}an`,
    pluralForm: word + (endsWithVowel ? 'ha' : 'aha'),
    relatedWords: `${originalWord}, ${originalWord}an, ${originalWord.match(/^[aeiou]/i) ? `peng${originalWord}an` : `pe${originalWord}an`}`,
    usageExamples: `1. To ${originalWord} (${originalWord.match(/^[aeiou]/i) ? `meng${originalWord}` : `me${originalWord}`})
2. Being ${originalWord}ed (di${originalWord}kan)
3. The ${originalWord} (${originalWord}an)`,
    timestamp: new Date().toISOString()
  };

  fetch('/submit-word', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(submission)
  })
  .then(response => response.json())
  .then(data => {
    showNotification('Word submitted successfully for review!');
  })
  .catch(error => {
    console.error('Error:', error);
    showNotification('Error submitting word');
  });
}

function downloadCustomText() {
  const sourceEl = customFontOutputParagraph.elt;
  if (!sourceEl || !sourceEl.textContent.trim()) return;

  const textColor = pngColorSelect ? pngColorSelect.value() : "#ffffff";
  const exportWidth = Math.max(sourceEl.clientWidth || 560, 320);

  const exportEl = document.createElement("div");
  exportEl.style.position = "fixed";
  exportEl.style.left = "-9999px";
  exportEl.style.top = "0";
  exportEl.style.width = exportWidth + "px";
  exportEl.style.padding = "20px";
  exportEl.style.boxSizing = "border-box";
  exportEl.style.background = "transparent";
  exportEl.style.backgroundColor = "transparent";
  exportEl.style.fontFamily = '"Zugrafi"';
  exportEl.style.fontSize = "28px";
  exportEl.style.fontFeatureSettings = '"calt" 1';
  exportEl.style.lineHeight = "1.5";
  exportEl.style.textAlign = "center";
  exportEl.style.whiteSpace = "pre-wrap";
  exportEl.style.overflowWrap = "break-word";
  exportEl.style.wordWrap = "break-word";

  if (textColor === "preview") {
    exportEl.innerHTML = sourceEl.innerHTML;
  } else {
    exportEl.style.color = textColor;
    exportEl.textContent = sourceEl.textContent;
  }

  document.body.appendChild(exportEl);

  const fontReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  fontReady.then(() => {
    return html2canvas(exportEl, {
      backgroundColor: null,
      scale: 2,
      logging: false,
      useCORS: true
    });
  }).then(canvas => {
    let image = canvas.toDataURL("image/png");
    let downloadLink = document.createElement('a');
    downloadLink.href = image;
    downloadLink.download = 'zugrafi-text.png';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  }).catch(err => {
    console.error("Error generating PNG:", err);
    showNotification("Error generating transparent PNG.");
  }).finally(() => {
    if (exportEl.parentNode) {
      exportEl.parentNode.removeChild(exportEl);
    }
  });
}

function goToAdmin() {
  let password = prompt("Enter admin password:");
  if (password === "zufrasi2024") {
    window.location.href = "/admin";
  }
}

function showNotification(message, duration = 3000) {
  const existingNotification = document.querySelector('.notification');
  if (existingNotification) {
    existingNotification.remove();
  }

  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => notification.classList.add('show'), 100);

  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => notification.remove(), 300);
  }, duration);
}
