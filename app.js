import { formatLocalDateTime } from "./date-time.js?v=1942f4";
import { getOutputScale, getPageScale } from "./pdf-layout.js?v=1942f4";

const PDF_URL = "./public/document.pdf";
const PDFJS_VERSION = "4.10.38";
const PDFJS_MODULE_URL = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.min.mjs`;
const PDFJS_WORKER_URL = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`;

const pagesContainer = document.querySelector("#pdf-pages");
const statusMessage = document.querySelector("#viewer-status");
let pdfDocument;
let issueTimestamp = new Date();
let renderGeneration = 0;
let resizeTimer;
let activeRenderTask;

function updateIssueDateTime() {
  const overlay = pagesContainer.querySelector(
    ".pdf-page.first-page .issue-overlay",
  );
  const dateNode = overlay?.querySelector("[data-issue-date]");
  const timeNode = overlay?.querySelector("[data-issue-time]");

  if (!dateNode || !timeNode) return;

  const { dateText, timeText } = formatLocalDateTime(issueTimestamp);
  dateNode.textContent = dateText;
  timeNode.textContent = timeText;
}

function showError(message, error) {
  console.error(message, error);
  statusMessage.textContent = message;
}

function createIssueOverlay(scale, baseWidth, baseHeight) {
  const overlay = document.createElement("div");
  overlay.className = "issue-overlay";
  overlay.setAttribute("aria-label", "Issue date and time");
  overlay.style.width = `${baseWidth}px`;
  overlay.style.height = `${baseHeight}px`;
  overlay.style.transform = `scale(${scale})`;
  overlay.append(
    createIssueLine("ইস্যুর তারিখ", "date"),
    createIssueLine("ইস্যুর সময়", "time"),
  );
  return overlay;
}

function createIssueLine(labelText, valueKind) {
  const line = document.createElement("div");
  line.className = `issue-line issue-line--${valueKind}`;

  const label = document.createElement("span");
  label.className = "issue-label";
  label.lang = "bn";
  label.textContent = labelText;

  const colon = document.createElement("span");
  colon.className = "issue-colon";
  colon.textContent = ":";

  const value = document.createElement("span");
  value.className = "issue-value";
  value.lang = "en";
  value.dir = "ltr";
  value.dataset[`issue${valueKind[0].toUpperCase()}${valueKind.slice(1)}`] = "";

  line.append(label, colon, value);
  return line;
}

async function renderDocument() {
  if (!pdfDocument) return;

  const generation = ++renderGeneration;
  if (activeRenderTask) {
    activeRenderTask.cancel();
    activeRenderTask = undefined;
  }

  pagesContainer.replaceChildren();
  const availableWidth = pagesContainer.clientWidth;
  if (availableWidth <= 0) return;

  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    const page = await pdfDocument.getPage(pageNumber);
    if (generation !== renderGeneration) return;

    const baseViewport = page.getViewport({ scale: 1 });
    const scale = getPageScale(baseViewport.width, availableWidth);
    const viewport = page.getViewport({ scale });
    const outputScale = getOutputScale(window.devicePixelRatio);
    const pageElement = document.createElement("section");
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("The browser could not create a canvas for the PDF.");
    }

    pageElement.className =
      pageNumber === 1 ? "pdf-page first-page" : "pdf-page";
    pageElement.setAttribute("aria-label", "PDF page");
    pageElement.style.width = `${viewport.width}px`;
    pageElement.style.height = `${viewport.height}px`;
    canvas.className = "pdf-canvas";
    canvas.width = Math.ceil(viewport.width * outputScale);
    canvas.height = Math.ceil(viewport.height * outputScale);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    pageElement.append(canvas);

    if (pageNumber === 1) {
      pageElement.append(
        createIssueOverlay(scale, baseViewport.width, baseViewport.height),
      );
    }

    pagesContainer.append(pageElement);
    const renderTask = page.render({
      canvasContext: context,
      viewport,
      transform:
        outputScale === 1
          ? null
          : [outputScale, 0, 0, outputScale, 0, 0],
    });
    activeRenderTask = renderTask;

    try {
      await renderTask.promise;
    } catch (error) {
      if (generation !== renderGeneration) return;
      throw error;
    } finally {
      if (activeRenderTask === renderTask) activeRenderTask = undefined;
    }

    if (generation !== renderGeneration) return;
    if (pageNumber === 1) {
      statusMessage.textContent = "";
      updateIssueDateTime();
    }
  }

  statusMessage.textContent = "";
}

async function startViewer() {
  let loadingDocument = false;

  try {
    const pdfjsLib = await import(PDFJS_MODULE_URL);
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
    loadingDocument = true;
    const loadingTask = pdfjsLib.getDocument(PDF_URL);
    pdfDocument = await loadingTask.promise;
    loadingDocument = false;
    await renderDocument();
  } catch (error) {
    const isMissingPdf =
      loadingDocument &&
      (error?.name === "MissingPDFException" ||
        (error?.name === "UnexpectedResponseException" && error.status === 404) ||
        (error instanceof TypeError && /fetch|network/i.test(error.message)));
    showError(
      isMissingPdf
        ? "PDF not found. Upload your PDF as public/document.pdf, then reload this page."
        : "The document could not be loaded. Please check public/document.pdf and try again.",
      error,
    );
  }
}

window.addEventListener("resize", () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    renderDocument().catch((error) => {
      showError("The document could not be rendered after resizing.", error);
    });
  }, 120);
});

window.addEventListener("pageshow", () => {
  issueTimestamp = new Date();
  updateIssueDateTime();
});

startViewer();
