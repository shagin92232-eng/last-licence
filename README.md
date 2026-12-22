# Document Viewer

A static, responsive PDF viewer that renders `public/document.pdf` with PDF.js.
It does not use the browser's built-in PDF viewer or display PDF controls.

## Upload or replace the PDF

Place your PDF at `public/document.pdf`. The viewer loads this relative path, so
it also works when deployed beneath a GitHub Pages repository path. Keep the
filename exactly `document.pdf`; replace that file to publish a different
document. The requested PDF is not currently available at that path. Upload it
to `public/document.pdf` before expecting the document to display.

## Run locally

From the repository root, start any static web server. For example, with Python:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly as a `file://`
URL is not supported because the PDF.js worker and PDF are fetched by the
browser.

## Deploy to GitHub Pages

1. Upload `public/document.pdf` and push the project to GitHub.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch containing the site (for example, `main`) and the
   repository root (`/`) as the folder, then save.
5. Open the published URL shown on the Pages settings screen. The page and PDF
   paths are relative, so a repository URL such as
   `https://<owner>.github.io/<repository>/` is supported.

## Issue date and time

The first page has an issue date/time overlay generated when the PDF is ready.
It uses the visitor's local browser date and time, formatted with English
numerals. Refreshing or reopening the page generates a new value. This is not
server-authoritative time; authoritative timestamps require a backend.

PDF.js and the Bengali font are loaded from public CDNs, so visitors need an
internet connection for those resources.
