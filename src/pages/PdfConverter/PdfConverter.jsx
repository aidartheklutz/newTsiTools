import { useEffect, useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import NavBar from "../../components/NavBar";
import "./PdfConverter.css";

const MAX_IMAGES = 20;
const FORMATS = [
  {
    id: "images",
    label: "Изображения",
    icon: "bi-file-earmark-image",
    accept: "image/*,.jpg,.jpeg,.png,.webp,.gif,.bmp,.avif",
  },
  {
    id: "docx",
    label: "DOCX",
    icon: "bi-file-earmark-word",
    accept:
      ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
  {
    id: "pptx",
    label: "PPTX",
    icon: "bi-file-earmark-slides",
    accept:
      ".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation",
  },
  {
    id: "txt",
    label: "Plain Text",
    icon: "bi-file-earmark-text",
    accept: ".txt,text/plain",
  },
];

const IMAGE_LAYOUTS = [
  { id: "original", label: "Размер изображения", icon: "bi-aspect-ratio" },
  { id: "portrait", label: "Портрет", icon: "bi-arrows-vertical" },
  { id: "landscape", label: "Альбом", icon: "bi-arrows" },
];

const DOCUMENT_MIME = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

function naturalNumber(path) {
  return Number(path.match(/(\d+)\.xml$/)?.[1] || 0);
}

function textFromXml(xml, paragraphTag, textTag) {
  const documentXml = new DOMParser().parseFromString(xml, "application/xml");
  return [...documentXml.getElementsByTagName(paragraphTag)]
    .map((paragraph) =>
      [...paragraph.getElementsByTagName(textTag)]
        .map((node) => node.textContent || "")
        .join(""),
    )
    .filter(Boolean);
}

async function extractDocx(file) {
  const zip = await JSZip.loadAsync(file);
  const documentFile = zip.file("word/document.xml");
  if (!documentFile) throw new Error("Не удалось прочитать документ DOCX.");
  const paragraphs = textFromXml(
    await documentFile.async("string"),
    "w:p",
    "w:t",
  );
  return paragraphs.length ? paragraphs : ["Документ не содержит текста."];
}

async function extractPptx(file) {
  const zip = await JSZip.loadAsync(file);
  const slides = Object.values(zip.files)
    .filter((entry) => /^ppt\/slides\/slide\d+\.xml$/.test(entry.name))
    .sort((a, b) => naturalNumber(a.name) - naturalNumber(b.name));
  if (!slides.length) throw new Error("Не удалось прочитать презентацию PPTX.");
  return Promise.all(
    slides.map(async (slide, index) => ({
      title: `Слайд ${index + 1}`,
      lines: textFromXml(await slide.async("string"), "a:p", "a:t"),
    })),
  );
}

async function getPdfMake() {
  const [{ default: pdfMake }, { default: fontVfs }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  pdfMake.addVirtualFileSystem(fontVfs);
  return pdfMake;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function baseName(filename) {
  return filename.replace(/\.[^.]+$/, "");
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Не удалось открыть изображение."));
    image.src = source;
  });
}

async function convertToPngBytes(file) {
  const source = URL.createObjectURL(file);
  try {
    const image = await loadImage(source);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext("2d").drawImage(image, 0, 0);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob) throw new Error("Не удалось подготовить изображение.");
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(source);
  }
}

async function createImagesPdf(files, layout) {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const a4Portrait = [595.28, 841.89];
  const a4Landscape = [841.89, 595.28];

  for (const file of files) {
    const sourceBytes = new Uint8Array(await file.arrayBuffer());
    const isJpeg = sourceBytes[0] === 0xff && sourceBytes[1] === 0xd8;
    const isPng =
      sourceBytes[0] === 0x89 &&
      sourceBytes[1] === 0x50 &&
      sourceBytes[2] === 0x4e &&
      sourceBytes[3] === 0x47;
    let image;

    if (isJpeg) {
      try {
        image = await pdf.embedJpg(sourceBytes);
      } catch {
        image = await pdf.embedPng(await convertToPngBytes(file));
      }
    } else if (isPng) {
      image = await pdf.embedPng(sourceBytes);
    } else {
      image = await pdf.embedPng(await convertToPngBytes(file));
    }
    let pageWidth;
    let pageHeight;
    let drawWidth;
    let drawHeight;
    let x;
    let y;

    if (layout === "original") {
      const pointScale = Math.min(
        0.75,
        14400 / Math.max(image.width, image.height),
      );
      pageWidth = Math.max(1, image.width * pointScale);
      pageHeight = Math.max(1, image.height * pointScale);
      drawWidth = pageWidth;
      drawHeight = pageHeight;
      x = 0;
      y = 0;
    } else {
      [pageWidth, pageHeight] =
        layout === "landscape" ? a4Landscape : a4Portrait;
      const margin = 28;
      const scale = Math.min(
        (pageWidth - margin * 2) / image.width,
        (pageHeight - margin * 2) / image.height,
        1,
      );
      drawWidth = image.width * scale;
      drawHeight = image.height * scale;
      x = (pageWidth - drawWidth) / 2;
      y = (pageHeight - drawHeight) / 2;
    }

    const page = pdf.addPage([pageWidth, pageHeight]);
    page.drawImage(image, { x, y, width: drawWidth, height: drawHeight });
  }
  return pdf.save();
}

export default function PdfConverter() {
  const [format, setFormat] = useState("images");
  const [files, setFiles] = useState([]);
  const [plainText, setPlainText] = useState("");
  const [imageLayout, setImageLayout] = useState("original");
  const [textPageSize, setTextPageSize] = useState("A4");
  const [fontSize, setFontSize] = useState(11);
  const [isDragging, setIsDragging] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);
  const activeFormat = useMemo(
    () => FORMATS.find((item) => item.id === format),
    [format],
  );
  const canConvert =
    format === "txt" ? Boolean(plainText.trim()) : files.length > 0;

  useEffect(() => {
    document.title = "Конвертер в PDF — TSITools";
  }, []);

  const chooseFormat = (nextFormat) => {
    setFormat(nextFormat);
    setFiles([]);
    setPlainText("");
    setMessage("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const acceptFiles = async (selectedFiles) => {
    const incoming = [...selectedFiles];
    if (!incoming.length) return;

    if (format === "images") {
      const images = incoming.filter(
        (file) =>
          file.type.startsWith("image/") ||
          /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name),
      );
      if (!images.length) {
        setMessage("Выберите файлы изображений.");
        return;
      }
      setFiles((current) => [...current, ...images].slice(0, MAX_IMAGES));
      setMessage(
        files.length + images.length > MAX_IMAGES
          ? `Можно добавить не больше ${MAX_IMAGES} изображений.`
          : "",
      );
      return;
    }

    const file = incoming[0];
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (format === "txt") {
      if (extension !== "txt" && file.type !== "text/plain") {
        setMessage("Выберите текстовый файл .txt.");
        return;
      }
      setPlainText(await file.text());
      setFiles([file]);
      setMessage("");
      return;
    }
    if (extension !== format && file.type !== DOCUMENT_MIME[format]) {
      setMessage(`Выберите файл формата ${activeFormat.label}.`);
      return;
    }
    setFiles([file]);
    setMessage("");
  };

  const convert = async () => {
    if (!canConvert || isConverting) return;
    setIsConverting(true);
    setMessage("");
    try {
      if (format === "images") {
        const pdfBytes = await createImagesPdf(files, imageLayout);
        const filename =
          files.length === 1 ? `${baseName(files[0].name)}.pdf` : "images.pdf";
        downloadBlob(
          new Blob([pdfBytes], { type: "application/pdf" }),
          filename,
        );
      } else {
        const pdfMake = await getPdfMake();
        let definition;
        if (format === "pptx") {
          const slides = await extractPptx(files[0]);
          definition = {
            pageSize: "A4",
            pageOrientation: "landscape",
            pageMargins: 50,
            content: slides.flatMap((slide, index) => [
              {
                text: slide.title,
                style: "slideTitle",
                pageBreak: index ? "before" : undefined,
              },
              {
                text: slide.lines.join("\n") || "Слайд не содержит текста.",
                style: "body",
              },
            ]),
            styles: {
              slideTitle: {
                fontSize: 24,
                bold: true,
                color: "#2218a7",
                margin: [0, 0, 0, 22],
              },
              body: { fontSize: 16, lineHeight: 1.45 },
            },
            defaultStyle: { font: "Roboto" },
          };
        } else {
          const lines =
            format === "docx"
              ? await extractDocx(files[0])
              : plainText.split(/\r?\n/);
          definition = {
            pageSize: format === "txt" ? textPageSize : "A4",
            pageMargins: [54, 58, 54, 58],
            content: lines.map((line) => ({
              text: line || " ",
              margin: [0, 0, 0, 7],
            })),
            defaultStyle: {
              font: "Roboto",
              fontSize: format === "txt" ? fontSize : 11,
              lineHeight: 1.35,
            },
          };
        }
        const filename =
          format === "txt"
            ? `${files[0] ? baseName(files[0].name) : "text"}.pdf`
            : `${baseName(files[0].name)}.pdf`;
        pdfMake.createPdf(definition).download(filename);
      }
      setMessage("PDF готов и сохранён в загрузки.");
    } catch (error) {
      console.error(error);
      setMessage(error.message || "Не удалось конвертировать файл.");
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <>
      <NavBar />
      <main className="content pdf-converter-page">
        <header className="pdf-converter-hero">
          <h1>Конвертер в PDF</h1>
        </header>
        <section
          className="pdf-converter-card"
          aria-labelledby="format-heading"
        >
          <h2 id="format-heading">Формат файла</h2>
          <div
            className="pdf-format-grid"
            role="radiogroup"
            aria-label="Формат файла"
          >
            {FORMATS.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`pdf-format-option${format === item.id ? " active" : ""}`}
                role="radio"
                aria-checked={format === item.id}
                onClick={() => chooseFormat(item.id)}
              >
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                <strong>{item.label}</strong>
              </button>
            ))}
          </div>

          {format === "txt" ? (
            <div className="pdf-text-workspace">
              <textarea
                value={plainText}
                onChange={(event) => setPlainText(event.target.value)}
                placeholder="Введите или вставьте текст сюда…"
                aria-label="Текст для PDF"
              />
              <input
                ref={inputRef}
                className="pdf-hidden-input"
                type="file"
                accept={activeFormat.accept}
                onChange={(event) => acceptFiles(event.target.files)}
              />
              <div className="pdf-text-controls">
                <button
                  type="button"
                  className="pdf-browse-button"
                  onClick={() => inputRef.current?.click()}
                >
                  <i className="bi bi-upload" aria-hidden="true" /> Загрузить
                  .txt
                </button>
                <label>
                  <span>Размер страницы</span>
                  <select
                    value={textPageSize}
                    onChange={(event) => setTextPageSize(event.target.value)}
                  >
                    <option value="A4">A4</option>
                    <option value="A5">A5</option>
                    <option value="LETTER">Letter</option>
                  </select>
                </label>
                <label className="pdf-font-size-control">
                  <span>Шрифт: {fontSize} pt</span>
                  <input
                    type="range"
                    min="8"
                    max="24"
                    value={fontSize}
                    onChange={(event) =>
                      setFontSize(Number(event.target.value))
                    }
                  />
                </label>
              </div>
            </div>
          ) : (
            <>
              <div
                className={`pdf-dropzone${isDragging ? " dragging" : ""}${files.length ? " has-file" : ""}`}
                onDragEnter={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget))
                    setIsDragging(false);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  acceptFiles(event.dataTransfer.files);
                }}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept={activeFormat.accept}
                  multiple={format === "images"}
                  onChange={(event) => acceptFiles(event.target.files)}
                />
                <div className="pdf-dropzone-icon">
                  <i
                    className={`bi ${files.length ? "bi-files" : "bi-cloud-arrow-up-fill"}`}
                    aria-hidden="true"
                  />
                </div>
                <strong>
                  {files.length
                    ? format === "images"
                      ? `Выбрано изображений: ${files.length}`
                      : files[0].name
                    : format === "images"
                      ? "Перетащите изображения сюда"
                      : "Перетащите файл сюда"}
                </strong>
                <button
                  type="button"
                  className="pdf-browse-button"
                  onClick={() => inputRef.current?.click()}
                >
                  {format === "images" && files.length
                    ? "Добавить изображения"
                    : "Выбрать файл"}
                </button>
              </div>
              {format === "images" && files.length > 0 && (
                <ol
                  className="pdf-image-list"
                  aria-label="Выбранные изображения"
                >
                  {files.map((file, index) => (
                    <li key={`${file.name}-${file.lastModified}-${index}`}>
                      <span>{index + 1}</span>
                      <strong>{file.name}</strong>
                      <button
                        type="button"
                        className="pdf-image-remove"
                        aria-label={`Удалить ${file.name}`}
                        onClick={() =>
                          setFiles((current) =>
                            current.filter(
                              (_, itemIndex) => itemIndex !== index,
                            ),
                          )
                        }
                      >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}

          {format === "images" && (
            <div className="pdf-image-settings">
              <h2>Размер страницы PDF</h2>
              <div
                className="pdf-layout-grid"
                role="radiogroup"
                aria-label="Размер страницы PDF"
              >
                {IMAGE_LAYOUTS.map((layout) => (
                  <button
                    type="button"
                    key={layout.id}
                    role="radio"
                    aria-checked={imageLayout === layout.id}
                    className={`pdf-layout-option${imageLayout === layout.id ? " active" : ""}`}
                    onClick={() => setImageLayout(layout.id)}
                  >
                    <i className={`bi ${layout.icon}`} aria-hidden="true" />
                    <span>{layout.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pdf-converter-actions">
            <button
              type="button"
              className="pdf-convert-button"
              disabled={!canConvert || isConverting}
              onClick={convert}
            >
              {isConverting ? (
                <>
                  <span className="pdf-spinner" aria-hidden="true" />
                  Создаём PDF…
                </>
              ) : (
                <>
                  <i
                    className="bi bi-file-earmark-arrow-down-fill"
                    aria-hidden="true"
                  />
                  Конвертировать в PDF
                </>
              )}
            </button>
            {message && (
              <p
                className={
                  message.startsWith("PDF готов") ? "success" : "error"
                }
                role="status"
              >
                {message}
              </p>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
