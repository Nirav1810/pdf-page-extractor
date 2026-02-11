# PDF Page Extractor

A high-performance, privacy-focused web application for extracting and splitting PDF pages entirely in the browser.

![PDF Page Extractor](public/og-image.png) *(Optional: Placeholder for project screenshot)*

## 🚀 Features

- **Drag & Drop Upload:** Easily upload PDFs using a modern, interactive drop zone.
- **Page Previews:** High-quality page thumbnails rendered using `pdfjs-dist`.
- **Extraction:** Select specific pages and merge them into a new PDF document.
- **Custom Split:** Split PDFs by custom ranges (e.g., `1-3, 5, 10-12`) into separate files, bundled into a ZIP archive.
- **100% Client-Side:** All processing happens in your browser. No files are ever sent to a server, ensuring maximum privacy.
- **Dark Mode:** A beautiful, responsive UI with dark/light mode support using OKLCH colors.

## 🛠️ Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **PDF Engines:** [pdf-lib](https://pdf-lib.js.org/) & [pdfjs-dist](https://mozilla.github.io/pdf.js/)
- **Utilities:** [JSZip](https://stuk.github.io/jszip/) & [FileSaver](https://github.com/eligrey/FileSaver.js/)
- **Icons:** [Lucide React](https://lucide.dev/)

## 📦 Getting Started

### Prerequisites

- Node.js 18+
- npm / yarn / pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Nirav1810/pdf-page-extractor.git
   cd pdf-page-extractor
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🛡️ Privacy

Your privacy is our priority. This tool processes all PDF data locally on your device. We do not store, view, or transmit any of your PDF content.

## 📄 License

This project is licensed under the MIT License.
