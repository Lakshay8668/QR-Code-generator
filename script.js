/* ============================================================
   QR Code Generator — script.js
   Handles QR generation, download, and UI interactions
   ============================================================ */

'use strict';

// ── DOM References ──────────────────────────────────────────
const qrInput       = document.getElementById('qr-input');
const generateBtn   = document.getElementById('generate-btn');
const downloadBtn   = document.getElementById('download-btn');
const resetBtn      = document.getElementById('reset-btn');
const clearBtn      = document.getElementById('clear-btn');
const qrDisplay     = document.getElementById('qr-display');
const qrPlaceholder = document.getElementById('qr-placeholder');
const qrResult      = document.getElementById('qr-result');
const qrCodeDiv     = document.getElementById('qrcode');
const actionButtons = document.getElementById('action-buttons');
const inputHint     = document.getElementById('input-hint');
const sizeSelect    = document.getElementById('qr-size');
const qrColorInput  = document.getElementById('qr-color');
const qrBgInput     = document.getElementById('qr-bg');
const colorPreview  = document.getElementById('color-preview');
const bgPreview     = document.getElementById('bg-preview');

// ── State ───────────────────────────────────────────────────
let qrInstance   = null;   // Holds the current QRCode instance
let currentValue = '';     // Tracks last generated value

// ── Helpers ─────────────────────────────────────────────────

/**
 * Show / hide the clear button based on input content.
 */
function updateClearBtn() {
  if (qrInput.value.trim().length > 0) {
    clearBtn.classList.add('visible');
  } else {
    clearBtn.classList.remove('visible');
  }
}

/**
 * Reset the hint text and style back to default.
 */
function resetHint() {
  inputHint.textContent = 'Supports URLs, plain text, emails, phone numbers & more';
  inputHint.classList.remove('error');
}

/**
 * Show an error hint message.
 * @param {string} msg - Error message to display.
 */
function showError(msg) {
  inputHint.textContent = msg;
  inputHint.classList.add('error');

  // Shake the input
  qrInput.style.animation = 'none';
  qrInput.offsetHeight; // reflow
  qrInput.style.animation = 'shakeInput 0.4s ease';

  setTimeout(resetHint, 3000);
}

/**
 * Extract a canvas element from the generated QR code (handles
 * both canvas-based and img-based outputs from qrcodejs).
 * @returns {HTMLCanvasElement|null}
 */
function getQRCanvas() {
  const canvas = qrCodeDiv.querySelector('canvas');
  if (canvas) return canvas;

  // Fallback: if library rendered an <img>, draw it onto a new canvas
  const img = qrCodeDiv.querySelector('img');
  if (img) {
    const size = parseInt(sizeSelect.value, 10);
    const fallback = document.createElement('canvas');
    fallback.width  = size;
    fallback.height = size;
    fallback.getContext('2d').drawImage(img, 0, 0, size, size);
    return fallback;
  }

  return null;
}

// ── Core: Generate QR Code ───────────────────────────────────

/**
 * Validate, clear any previous QR, generate a new QR code, and
 * update the UI to display it with the download / reset buttons.
 */
function generateQR() {
  const rawValue = qrInput.value.trim();

  // Validation
  if (!rawValue) {
    showError('⚠ Please enter some text or a URL first.');
    qrInput.focus();
    return;
  }

  // Button loading state
  generateBtn.classList.add('loading');
  generateBtn.disabled = true;
  generateBtn.querySelector('.btn-text').textContent = 'Generating…';

  // Short delay for visual feedback then render
  setTimeout(() => {
    try {
      const size  = parseInt(sizeSelect.value, 10);
      const fgColor = qrColorInput.value;
      const bgColor = qrBgInput.value;

      // Clear previous QR
      if (qrInstance) {
        qrInstance.clear();
        qrInstance = null;
      }
      qrCodeDiv.innerHTML = '';

      // Create new QR code using qrcodejs
      qrInstance = new QRCode(qrCodeDiv, {
        text:           rawValue,
        width:          size,
        height:         size,
        colorDark:      fgColor,
        colorLight:     bgColor,
        correctLevel:   QRCode.CorrectLevel.H,
      });

      currentValue = rawValue;

      // Show QR area
      qrPlaceholder.classList.add('hidden');
      qrResult.classList.remove('hidden');
      qrDisplay.classList.add('has-qr');
      actionButtons.classList.remove('hidden');

    } catch (err) {
      showError('⚠ Could not generate QR code. Please try again.');
      console.error('[QRGen] Error:', err);
    } finally {
      // Reset button
      generateBtn.classList.remove('loading');
      generateBtn.disabled = false;
      generateBtn.querySelector('.btn-text').textContent = 'Generate QR Code';
    }
  }, 250);
}

// ── Core: Download QR Code ───────────────────────────────────

/**
 * Convert the QR canvas to a PNG data URL and trigger a download.
 */
function downloadQR() {
  const canvas = getQRCanvas();

  if (!canvas) {
    showError('⚠ No QR code to download yet.');
    return;
  }

  // Build a safe filename from the content
  const safeName = currentValue
    .replace(/^https?:\/\//, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40) || 'qrcode';

  const dataURL = canvas.toDataURL('image/png');
  const link    = document.createElement('a');
  link.href     = dataURL;
  link.download = `qrcode_${safeName}.png`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Visual feedback on the button
  downloadBtn.textContent = '✓ Downloaded!';
  downloadBtn.style.background = 'linear-gradient(135deg, #16a34a, #15803d)';
  setTimeout(() => {
    downloadBtn.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      Download QR Code`;
    downloadBtn.style.background = '';
  }, 2200);
}

// ── Core: Reset UI ───────────────────────────────────────────

/**
 * Clear the generated QR code and return the UI to its initial state.
 */
function resetUI() {
  // Destroy existing QR instance
  if (qrInstance) {
    qrInstance.clear();
    qrInstance = null;
  }
  qrCodeDiv.innerHTML = '';
  currentValue = '';

  // Reset input
  qrInput.value = '';
  updateClearBtn();
  resetHint();

  // Swap views
  qrResult.classList.add('hidden');
  qrPlaceholder.classList.remove('hidden');
  qrDisplay.classList.remove('has-qr');
  actionButtons.classList.add('hidden');

  qrInput.focus();
}

// ── Color Picker Sync ────────────────────────────────────────

qrColorInput.addEventListener('input', () => {
  colorPreview.style.background = qrColorInput.value;
});

qrBgInput.addEventListener('input', () => {
  bgPreview.style.background = qrBgInput.value;
});

// ── Event Listeners ──────────────────────────────────────────

// Generate on button click
generateBtn.addEventListener('click', generateQR);

// Generate on Enter key press within input
qrInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') generateQR();
});

// Show / hide clear button while typing
qrInput.addEventListener('input', () => {
  updateClearBtn();
  if (inputHint.classList.contains('error')) resetHint();
});

// Clear the input field
clearBtn.addEventListener('click', () => {
  qrInput.value = '';
  updateClearBtn();
  resetHint();
  qrInput.focus();
});

// Download the generated QR code
downloadBtn.addEventListener('click', downloadQR);

// Reset to initial state
resetBtn.addEventListener('click', resetUI);

// ── Shake Animation (injected via JS) ────────────────────────
(function injectShakeKeyframe() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shakeInput {
      0%  { transform: translateX(0); }
      20% { transform: translateX(-6px); }
      40% { transform: translateX(6px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
      100%{ transform: translateX(0); }
    }
  `;
  document.head.appendChild(style);
})();

// ── Init ─────────────────────────────────────────────────────
qrInput.focus();
