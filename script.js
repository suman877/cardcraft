/* Ultra UX — responsive, animated, capture-safe, cross-device */
const TAXONOMY = {
  "Science": ["Physics", "Chemistry", "Biology", "Astrophysics", "Earth Science", "Materials"],
  "Technology": ["Computer Science", "AI & ML", "Cybersecurity", "Robotics", "HCI", "Data Science"],
  "Engineering": ["Mechanical", "Electrical", "Civil", "Aerospace", "Biomedical"],
  "Medicine": ["Public Health", "Neuroscience", "Psychiatry", "Oncology"],
  "Social Sciences": ["Psychology", "Sociology", "Anthropology", "Economics", "Political Science"],
  "Arts & Humanities": ["Philosophy", "Literature", "History", "Linguistics", "Fine Arts"],
  "Business": ["Finance", "Marketing", "Entrepreneurship", "Management", "Sustainability"],
  "Environment": ["Climate Change", "Conservation", "Pollution", "Sustainability"],
  "Interdisciplinary": ["AI Ethics", "Cognitive Science", "Bioethics", "Digital Humanities"]
};

const $ = id => document.getElementById(id);

// Form elements
const urlInput = $('urlInput'), autoFillBtn = $('autoFillBtn'), resetUrlBtn = $('resetUrlBtn');
const wordCountBtn = $('wordCountBtn'), wordCountStatus = $('wordCountStatus');
const limewireBtn = $('limewireBtn'), limewireStatus = $('limewireStatus');
const summarizerBtn = $('summarizerBtn'), summarizerStatus = $('summarizerStatus');
const titleF = $('title'), mediaF = $('media'), dateF = $('dateRead'), readerF = $('reader');
const mainCat = $('mainCat'), subCat = $('subCat'), keywordsF = $('keywords');
const readTimeF = $('readTime'), wordCountField = $('wordCountField');
const remark = $('remark'), remarkCount = $('remarkCount');
const updatePreviewBtn = $('updatePreview'), downloadPng = $('downloadPng'), downloadPdf = $('downloadPdf');
const resetBtn = $('resetBtn');
const savedList = $('savedList'), clearAll = $('clearAll');
const heartBtn = $('heartBtn'), heartCount = $('heartCount');

// Preview nodes
const eTitle = $('eTitle'), eMedia = $('eMedia'), eDate = $('eDate'), eReader = $('eReader');
const eMain = $('eMain'), eSub = $('eSub'), eReadTime = $('eReadTime');
const eKeywords = $('eKeywords'), eRemark = $('eRemark'), siteBadge = $('siteBadge'), savedAt = $('savedAt');
const exportCard = $('exportCard'), qrCanvasOff = $('qrCanvasOff'), qrImg = $('qrImg');

// Modals
const helpModal = $('helpModal'), thanksModal = $('thanksModal'), summarizerModal = $('summarizerModal');
const closeHelpBtn = $('closeHelpBtn'), closeThanksBtn = $('closeThanksBtn'), closeSummarizerBtn = $('closeSummarizerBtn');
const summarizerBestBtn = $('summarizerBestBtn'), tubeOnAIBtn = $('tubeOnAIBtn');

// Dependency checks
if (!window.html2canvas) console.error('html2canvas not loaded');
if (!window.jspdf) console.error('jsPDF not loaded');
if (!window.QRCode) console.error('QRCode.js not loaded');

// Populate category selects
function populateSelect(select, options, defaultText) {
  select.innerHTML = '';
  if (defaultText) {
    const o = document.createElement('option'); o.value = ''; o.textContent = defaultText; select.appendChild(o);
  }
  options.forEach(k => {
    const o = document.createElement('option'); o.value = k; o.textContent = k; select.appendChild(o);
  });
}

populateSelect(mainCat, Object.keys(TAXONOMY), 'Select Main Category');
mainCat.addEventListener('change', () => populateSelect(subCat, TAXONOMY[mainCat.value] || [], 'Select Sub Category'));
mainCat.value = Object.keys(TAXONOMY)[0];
populateSelect(subCat, TAXONOMY[mainCat.value] || [], 'Select Sub Category');

// Helper functions
function calculateReadingTime(wordCount, wordsPerMinute = 200) {
  if (!wordCount || wordCount <= 0) return "~0 min read (0 words)";
  const time = Math.ceil(wordCount / wordsPerMinute);
  return `~${time} min${time === 1 ? '' : 's'} read (${wordCount} words)`;
}

function getWordCount(text) {
  if (!text || typeof text !== 'string' || !text.trim()) return 0;
  return text.trim().split(/\s+/).length;
}

const nowString = () => new Date().toLocaleString();

function isValidUrl(url) {
  try { new URL(url); return url.startsWith('http://') || url.startsWith('https://'); } catch { return false; }
}

// External service handlers
wordCountBtn.addEventListener('click', () => {
  window.open('https://www.seoreviewtools.com/bulk-web-page-word-count-checker/', '_blank');
  wordCountStatus.innerHTML = `Opened Word Counter. Paste word count into Word Count field.`;
});

limewireBtn.addEventListener('click', () => {
  window.open('https://limewire.com/?referrer=pq7i8xx7p2', '_blank');
  limewireStatus.innerHTML = `Opened File Uploader. Paste shareable URL from the tool.`;
});

summarizerBtn.addEventListener('click', () => {
  summarizerModal.style.display = 'flex';
});

summarizerBestBtn.addEventListener('click', () => {
  window.open('https://summarizer.best', '_blank');
  summarizerStatus.innerHTML = `Opened Instant Summary. Paste summary into Reminder Note.`;
  summarizerModal.style.display = 'none';
});

tubeOnAIBtn.addEventListener('click', () => {
  window.open('https://tubeonai.com/web-article-summarizer/', '_blank');
  summarizerStatus.innerHTML = `Opened Smart Insights. Paste summary into Reminder Note.`;
  summarizerModal.style.display = 'none';
});

closeSummarizerBtn.addEventListener('click', () => {
  summarizerModal.style.display = 'none';
});

// Update preview
function updatePreview(save = true) {
  eTitle.textContent = titleF.value || 'Title';
  eMedia.textContent = mediaF.value || 'Media';
  eDate.textContent = dateF.value ? new Date(dateF.value).toLocaleDateString() : 'Date';
  eReader.textContent = readerF.value || 'Reader';
  eMain.textContent = mainCat.value || 'Category';
  eSub.textContent = subCat.value || 'Sub';
  eReadTime.textContent = readTimeF.value || '~0 min read';
  eRemark.textContent = remark.value || 'Your takeaway…';
  siteBadge.textContent = mediaF.value ? mediaF.value.slice(0, 20) : '—';
  savedAt.textContent = `Saved ${nowString()}`;
  eKeywords.innerHTML = '';
  (keywordsF.value || '').split(',').map(k => k.trim()).filter(k => k).slice(0, 10).forEach(k => {
    const span = document.createElement('span');
    span.className = 'keyword-pill';
    span.textContent = k;
    eKeywords.appendChild(span);
  });
  if (save) saveLocal();
}

// Debounced update for live preview
let debounceTimer;
function updatePreviewDebounced() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(updatePreview, 300);
}

// Input event listeners for live preview
[titleF, mediaF, dateF, readerF, mainCat, subCat, keywordsF, remark].forEach(el => {
  el.addEventListener('input', updatePreviewDebounced);
});

wordCountField.addEventListener('input', () => {
  readTimeF.value = calculateReadingTime(parseInt(wordCountField.value || 0));
  updatePreviewDebounced();
});

// Remark word count limiter
remark.addEventListener('input', () => {
  const count = getWordCount(remark.value);
  remarkCount.textContent = `${count} / 200`;
  remark.parentElement.classList.toggle('warning', count > 180);
  if (count > 200) remark.value = remark.value.trim().split(/\s+/).slice(0, 200).join(' ');
});

// Auto-fill (mock implementation)
autoFillBtn.addEventListener('click', () => {
  if (!isValidUrl(urlInput.value)) return alert('Please enter a valid URL');
  autoFillBtn.disabled = true;
  autoFillBtn.classList.add('loading');
  autoFillBtn.textContent = 'Fetching…';
  setTimeout(() => {
    // Mock metadata extraction based on URL
    const url = new URL(urlInput.value);
    const domain = url.hostname.replace(/^www\./, '').replace(/\.\w+$/, '');
    // Extract path for a more specific title, if available
    const pathSegments = url.pathname.split('/').filter(segment => segment);
    let articleTitle = pathSegments.length > 0 
      ? pathSegments[pathSegments.length - 1]
          .replace(/-/g, ' ')
          .replace(/\b\w/g, c => c.toUpperCase())
      : 'Latest News';
    titleF.value = `${domain.charAt(0).toUpperCase() + domain.slice(1)}: ${articleTitle}`;
    mediaF.value = domain.toUpperCase();
    keywordsF.value = 'news, article, insights';
    remark.value = `Key takeaways from the article titled "${articleTitle}".`;
    remarkCount.textContent = `${getWordCount(remark.value)} / 200`;
    mainCat.value = 'Technology';
    populateSelect(subCat, TAXONOMY[mainCat.value], 'Select Sub Category');
    subCat.value = 'Data Science';
    wordCountField.value = '500';
    readTimeF.value = calculateReadingTime(500);
    generateQRandEmbed(urlInput.value);
    updatePreview();
    autoFillBtn.disabled = false;
    autoFillBtn.classList.remove('loading');
    autoFillBtn.textContent = 'Quick Fill';
  }, 1000);
});

// QR Code generation
function generateQRandEmbed(url) {
  qrCanvasOff.innerHTML = '';
  if (!url || !isValidUrl(url)) { qrImg.style.display = 'none'; qrImg.src = ''; return; }
  new QRCode(qrCanvasOff, {
    text: url,
    width: 80,
    height: 80,
    colorDark: '#000000',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.H
  });
  setTimeout(() => {
    const canvas = qrCanvasOff.querySelector('canvas');
    if (canvas) {
      qrImg.src = canvas.toDataURL('image/png');
      qrImg.style.display = 'block';
    }
  }, 100);
}

// Prepare capture
async function prepareCapture(node) {
  document.body.classList.add('capture-mode');
  node.style.backgroundColor = '#ffffff';
  await new Promise(resolve => setTimeout(resolve, 100));
}

// Restore after capture
function restoreAfterCapture(node) {
  document.body.classList.remove('capture-mode');
  node.style.backgroundColor = '';
}

// PNG export
downloadPng.addEventListener('click', async () => {
  updatePreview();
  downloadPng.disabled = true;
  downloadPng.classList.add('loading');
  try {
    await prepareCapture(exportCard);
    const canvas = await html2canvas(exportCard, { scale: 2, backgroundColor: '#ffffff' });
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = (titleF.value || 'article') + '.png';
    link.click();
  } catch (e) {
    console.error(e);
    alert('PNG export failed.');
  } finally {
    restoreAfterCapture(exportCard);
    downloadPng.disabled = false;
    downloadPng.classList.remove('loading');
  }
});

// PDF export
downloadPdf.addEventListener('click', async () => {
  updatePreview();
  downloadPdf.disabled = true;
  downloadPdf.classList.add('loading');
  try {
    await prepareCapture(exportCard);
    const canvas = await html2canvas(exportCard, { scale: 2, backgroundColor: '#ffffff' });
    const imgData = canvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, 'PNG', 10, 10, pdfWidth - 20, pdfHeight);
    pdf.save((titleF.value || 'article') + '.pdf');
  } catch (e) {
    console.error(e);
    alert('PDF export failed.');
  } finally {
    restoreAfterCapture(exportCard);
    downloadPdf.disabled = false;
    downloadPdf.classList.remove('loading');
  }
});

// Reset form
resetBtn.addEventListener('click', () => {
  if (!confirm('Reset form and preview?')) return;
  urlInput.value = '';
  titleF.value = '';
  mediaF.value = '';
  dateF.value = '';
  readerF.value = '';
  mainCat.value = Object.keys(TAXONOMY)[0];
  populateSelect(subCat, TAXONOMY[mainCat.value], 'Select Sub Category');
  subCat.value = '';
  keywordsF.value = '';
  wordCountField.value = '';
  readTimeF.value = '~0 min read (0 words)';
  remark.value = '';
  remarkCount.textContent = '0 / 200';
  remark.parentElement.classList.remove('warning');
  qrImg.src = '';
  qrImg.style.display = 'none';
  qrCanvasOff.innerHTML = '';
  wordCountStatus.innerHTML = `Paste word count into Word Count field.`;
  limewireStatus.innerHTML = `Paste shareable URL from the tool.`;
  summarizerStatus.innerHTML = `Paste summary into Reminder Note.`;
  updatePreview(false);
});

// Local storage
function saveLocal() {
  const cards = JSON.parse(localStorage.getItem('articleCards') || '[]');
  cards.unshift({
    url: urlInput.value,
    title: titleF.value,
    media: mediaF.value,
    date: dateF.value,
    reader: readerF.value,
    mainCat: mainCat.value,
    subCat: subCat.value,
    keywords: keywordsF.value,
    wordCount: wordCountField.value,
    readTime: readTimeF.value,
    remark: remark.value,
    timestamp: nowString()
  });
  localStorage.setItem('articleCards', JSON.stringify(cards.slice(0, 50)));
  loadSaved();
}

function loadSaved() {
  savedList.innerHTML = '';
  const cards = JSON.parse(localStorage.getItem('articleCards') || '[]');
  cards.forEach((card, index) => {
    const li = document.createElement('li');
    li.textContent = card.title || 'Untitled';
    li.addEventListener('click', () => {
      urlInput.value = card.url || '';
      titleF.value = card.title || '';
      mediaF.value = card.media || '';
      dateF.value = card.date || '';
      readerF.value = card.reader || '';
      mainCat.value = card.mainCat || Object.keys(TAXONOMY)[0];
      populateSelect(subCat, TAXONOMY[mainCat.value], 'Select Sub Category');
      subCat.value = card.subCat || '';
      keywordsF.value = card.keywords || '';
      wordCountField.value = card.wordCount || '';
      readTimeF.value = card.readTime || '~0 min read (0 words)';
      remark.value = card.remark || '';
      remarkCount.textContent = `${getWordCount(remark.value)} / 200`;
      generateQRandEmbed(card.url);
      wordCountStatus.innerHTML = card.wordCount ? `Word count: ${card.wordCount}` : `Paste word count into Word Count field.`;
      limewireStatus.innerHTML = `Paste shareable URL from the tool.`;
      summarizerStatus.innerHTML = card.remark ? `Summary loaded in Reminder Note.` : `Paste summary into Reminder Note.`;
      updatePreview(false);
    });
    savedList.appendChild(li);
  });
}

clearAll.addEventListener('click', () => {
  if (confirm('Clear all saved cards?')) {
    localStorage.removeItem('articleCards');
    loadSaved();
  }
});

// Appreciation counter
heartBtn.addEventListener('click', () => {
  let count = parseInt(localStorage.getItem('heartCount') || '0') + 1;
  localStorage.setItem('heartCount', count);
  heartCount.textContent = count;
  thanksModal.style.display = 'flex';
});

closeThanksBtn.addEventListener('click', () => {
  thanksModal.style.display = 'none';
});

closeHelpBtn.addEventListener('click', () => {
  helpModal.style.display = 'none';
});

helpBtn.addEventListener('click', () => {
  helpModal.style.display = 'flex';
});

// Theme switcher
themeSelect.addEventListener('change', (e) => {
  document.body.dataset.theme = e.target.value;
});

// Ensure DOM is loaded before attaching event listeners
document.addEventListener('DOMContentLoaded', () => {
  if (!resetUrlBtn || !urlInput) {
    console.warn('Reset URL button or URL input not found in DOM');
    return;
  }
  // Reset URL button handler with touch support
  const resetUrlHandler = () => {
    urlInput.value = '';
    generateQRandEmbed('');
    updatePreview();
  };
  resetUrlBtn.addEventListener('click', resetUrlHandler);
  resetUrlBtn.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevent default touch behavior (e.g., zoom)
    resetUrlHandler();
  });
});

// Initialize
window.addEventListener('load', () => {
  dateF.valueAsDate = new Date();
  loadSaved();
  updatePreview(false);
  heartCount.textContent = localStorage.getItem('heartCount') || '0';
  wordCountStatus.innerHTML = `Paste word count into Word Count field.`;
  limewireStatus.innerHTML = `Paste shareable URL from the tool.`;
  summarizerStatus.innerHTML = `Paste summary into Reminder Note.`;
});