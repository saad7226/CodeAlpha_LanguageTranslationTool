const languages = [
  ["auto", "Detect language"], ["en", "English"], ["ar", "Arabic"], ["zh", "Chinese"],
  ["fr", "French"], ["de", "German"], ["hi", "Hindi"], ["id", "Indonesian"],
  ["it", "Italian"], ["ja", "Japanese"], ["ko", "Korean"], ["pt", "Portuguese"],
  ["ru", "Russian"], ["es", "Spanish"], ["tr", "Turkish"], ["ur", "Urdu"]
];

const sourceLanguage = document.querySelector("#sourceLanguage");
const targetLanguage = document.querySelector("#targetLanguage");
const sourceText = document.querySelector("#sourceText");
const translationOutput = document.querySelector("#translationOutput");
const translateButton = document.querySelector("#translateButton");
const translateButtonText = document.querySelector("#translateButtonText");
const characterCount = document.querySelector("#characterCount");
const statusMessage = document.querySelector("#statusMessage");
const historySection = document.querySelector("#historySection");
const historyList = document.querySelector("#historyList");

function populateLanguages() {
  languages.forEach(([code, name]) => {
    sourceLanguage.add(new Option(name, code));
  });
  languages.slice(1).forEach(([code, name]) => {
    targetLanguage.add(new Option(name, code));
  });
  sourceLanguage.value = "auto";
  targetLanguage.value = "es";
  updateLanguageLabels();
}

function getLanguageName(code) {
  return languages.find(([languageCode]) => languageCode === code)?.[1] || code.toUpperCase();
}

function updateLanguageLabels() {
  document.querySelector("#sourceLabel").textContent = getLanguageName(sourceLanguage.value);
  document.querySelector("#targetLabel").textContent = getLanguageName(targetLanguage.value);
}

async function translateText(text, source, target) {
  const endpoint = "https://api.mymemory.translated.net/get";
  let resolvedSource = source;
  if (source === "auto") {
    resolvedSource = navigator.language?.toLowerCase().split("-")[0] || "en";
  }
  const supportedSource = languages.some(([code]) => code === resolvedSource);
  if (!supportedSource) resolvedSource = "en";
  const url = `${endpoint}?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(resolvedSource + "|" + target)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Translation service is unavailable.");
  const data = await response.json();
  if (data.responseStatus !== 200 || !data.responseData?.translatedText) {
    throw new Error(data.responseDetails || "Could not translate this text.");
  }
  return data.responseData.translatedText;
}

async function handleTranslate() {
  const text = sourceText.value.trim();
  statusMessage.textContent = "";

  if (!text) {
    statusMessage.textContent = "Please enter text to translate.";
    sourceText.focus();
    return;
  }
  if (sourceLanguage.value !== "auto" && sourceLanguage.value === targetLanguage.value) {
    statusMessage.textContent = "Choose two different languages.";
    return;
  }

  translateButton.disabled = true;
  translateButtonText.textContent = "Translating...";
  translationOutput.className = "translation-output loading";
  translationOutput.textContent = "Translating…";

  try {
    const result = await translateText(text, sourceLanguage.value, targetLanguage.value);
    translationOutput.className = "translation-output";
    translationOutput.textContent = result;
    addToHistory(text, result, sourceLanguage.value, targetLanguage.value);
  } catch (error) {
    translationOutput.className = "translation-output placeholder";
    translationOutput.textContent = "Translation unavailable";
    statusMessage.textContent = error.message || "Unable to translate. Check your connection.";
  } finally {
    translateButton.disabled = false;
    translateButtonText.textContent = "Translate";
  }
}

function addToHistory(source, translated, sourceCode, targetCode) {
  const history = getHistory();
  const item = { source, translated, sourceCode, targetCode, timestamp: Date.now() };
  const next = [item, ...history.filter(entry => !(entry.source === source && entry.translated === translated))].slice(0, 6);
  localStorage.setItem("lingua-history", JSON.stringify(next));
  renderHistory();
}

function getHistory() {
  try { return JSON.parse(localStorage.getItem("lingua-history") || "[]"); }
  catch { return []; }
}

function renderHistory() {
  const history = getHistory();
  historySection.hidden = history.length === 0;
  historyList.innerHTML = "";
  history.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-item";
    button.innerHTML = `<small>${getLanguageName(item.sourceCode)} → ${getLanguageName(item.targetCode)}</small><strong></strong>`;
    button.querySelector("strong").textContent = item.source;
    button.addEventListener("click", () => {
      sourceText.value = item.source;
      sourceLanguage.value = item.sourceCode;
      targetLanguage.value = item.targetCode;
      characterCount.textContent = `${item.source.length} / 500`;
      translationOutput.textContent = item.translated;
      translationOutput.className = "translation-output";
      updateLanguageLabels();
      sourceText.focus();
    });
    historyList.appendChild(button);
  });
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

async function copyTranslation() {
  const text = translationOutput.textContent.trim();
  if (!text || text === "Translation appears here" || text === "Translation unavailable") {
    showToast("Nothing to copy");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied to clipboard");
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    showToast("Copied to clipboard");
  }
}

function speak(text, languageCode) {
  if (!text || !("speechSynthesis" in window)) {
    showToast("Text-to-speech is not available");
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  if (languageCode !== "auto") utterance.lang = languageCode;
  speechSynthesis.speak(utterance);
}

translateButton.addEventListener("click", handleTranslate);
sourceText.addEventListener("input", () => {
  characterCount.textContent = `${sourceText.value.length} / 500`;
  statusMessage.textContent = "";
});
sourceText.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") handleTranslate();
});
sourceLanguage.addEventListener("change", updateLanguageLabels);
targetLanguage.addEventListener("change", updateLanguageLabels);

document.querySelector("#swapButton").addEventListener("click", () => {
  if (sourceLanguage.value === "auto") sourceLanguage.value = "en";
  if (sourceLanguage.value !== "auto") {
    const previousSource = sourceLanguage.value;
    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = previousSource;
  }
  const previousText = sourceText.value;
  sourceText.value = translationOutput.textContent === "Translation appears here" || translationOutput.textContent === "Translation unavailable"
    ? previousText
    : translationOutput.textContent;
  characterCount.textContent = `${sourceText.value.length} / 500`;
  translationOutput.textContent = previousText || "Translation appears here";
  translationOutput.className = previousText ? "translation-output" : "translation-output placeholder";
  statusMessage.textContent = "";
  updateLanguageLabels();
});

document.querySelector("#clearButton").addEventListener("click", () => {
  sourceText.value = "";
  characterCount.textContent = "0 / 500";
  translationOutput.textContent = "Translation appears here";
  translationOutput.className = "translation-output placeholder";
  statusMessage.textContent = "";
  sourceText.focus();
});

document.querySelector("#copyButton").addEventListener("click", copyTranslation);
document.querySelector("#sourceSpeak").addEventListener("click", () => speak(sourceText.value.trim(), sourceLanguage.value));
document.querySelector("#targetSpeak").addEventListener("click", () => speak(translationOutput.textContent.trim(), targetLanguage.value));

document.querySelector("#clearHistory").addEventListener("click", () => {
  localStorage.removeItem("lingua-history");
  renderHistory();
  showToast("History cleared");
});

const themeToggle = document.querySelector("#themeToggle");
const savedTheme = localStorage.getItem("lingua-theme");
if (savedTheme === "dark") document.body.classList.add("dark");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("lingua-theme", isDark ? "dark" : "light");
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
});

populateLanguages();
renderHistory();
translationOutput.className = "translation-output placeholder";
