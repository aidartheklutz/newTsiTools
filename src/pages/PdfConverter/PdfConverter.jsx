import { useEffect, useMemo, useRef, useState } from "react";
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

function decodeBase64File(base64) {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function convertOfficeToPdf(file, format) {
  const token = import.meta.env.VITE_CONVERTAPI_TOKEN?.trim();
  if (!token) {
    throw new Error("Добавьте VITE_CONVERTAPI_TOKEN в файл .env.");
  }

  const formData = new FormData();
  formData.append("File", file, file.name);
  formData.append("StoreFile", "false");

  const response = await fetch(
    `https://v2.convertapi.com/convert/${format}/to/pdf`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/octet-stream",
      },
      body: formData,
    },
  );

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    throw new Error(
      errorPayload.Message || "Не удалось экспортировать Office-файл в PDF.",
    );
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const result = await response.json();
    const convertedFile = result.Files?.[0];
    if (convertedFile?.FileData) {
      return new Blob([decodeBase64File(convertedFile.FileData)], {
        type: "application/pdf",
      });
    }
    if (convertedFile?.Url) {
      const downloadResponse = await fetch(convertedFile.Url);
      if (downloadResponse.ok) return downloadResponse.blob();
    }
    throw new Error("Сервис не вернул готовый PDF.");
  }

  return response.blob();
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
  pdf.setSubject(
    `Images converted to PDF using TSITools\nИзображения собраны в PDF с помощью TSITools`,
  );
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
  const [draggedImageIndex, setDraggedImageIndex] = useState(null);
  const [dragOverImageIndex, setDragOverImageIndex] = useState(null);
  const [isConverting, setIsConverting] = useState(false);
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);
  const fileKeysRef = useRef(new WeakMap());
  const nextFileKeyRef = useRef(0);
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
    setDraggedImageIndex(null);
    setDragOverImageIndex(null);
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

  const getFileKey = (file) => {
    if (!fileKeysRef.current.has(file)) {
      fileKeysRef.current.set(file, `image-${nextFileKeyRef.current}`);
      nextFileKeyRef.current += 1;
    }
    return fileKeysRef.current.get(file);
  };

  const moveImage = (fromIndex, toIndex) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= files.length) return;
    setFiles((current) => {
      const reordered = [...current];
      const [movedFile] = reordered.splice(fromIndex, 1);
      reordered.splice(toIndex, 0, movedFile);
      return reordered;
    });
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
      } else if (format === "docx" || format === "pptx") {
        const officePdf = await convertOfficeToPdf(files[0], format);
        downloadBlob(officePdf, `${baseName(files[0].name)}.pdf`);
      } else {
        const pdfMake = await getPdfMake();
        const lines = plainText.split(/\r?\n/);
        const definition = {
          pageSize: textPageSize,
          pageMargins: [54, 58, 54, 58],
          content: lines.map((line) => ({
            text: line || " ",
            margin: [0, 0, 0, 7],
          })),
          defaultStyle: {
            font: "Roboto",
            fontSize,
            lineHeight: 1.35,
          },
        };
        const filename = `${files[0] ? baseName(files[0].name) : "text"}.pdf`;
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
                    <li
                      key={getFileKey(file)}
                      className={`${draggedImageIndex === index ? "dragging" : ""}${dragOverImageIndex === index ? " drag-over" : ""}`.trim()}
                      onDragOver={(event) => {
                        if (draggedImageIndex === null) return;
                        event.preventDefault();
                        event.dataTransfer.dropEffect = "move";
                        setDragOverImageIndex(index);
                      }}
                      onDrop={(event) => {
                        if (draggedImageIndex === null) return;
                        event.preventDefault();
                        moveImage(draggedImageIndex, index);
                        setDraggedImageIndex(null);
                        setDragOverImageIndex(null);
                      }}
                    >
                      <span>{index + 1}</span>
                      <button
                        type="button"
                        className="pdf-image-grip"
                        draggable
                        aria-label={`Изменить порядок ${file.name}. Позиция ${index + 1}`}
                        title="Перетащите, чтобы изменить порядок"
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = "move";
                          event.dataTransfer.setData("text/plain", String(index));
                          setDraggedImageIndex(index);
                          setDragOverImageIndex(index);
                        }}
                        onDragEnd={() => {
                          setDraggedImageIndex(null);
                          setDragOverImageIndex(null);
                        }}
                        onKeyDown={(event) => {
                          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") {
                            return;
                          }
                          event.preventDefault();
                          const nextIndex =
                            index + (event.key === "ArrowUp" ? -1 : 1);
                          moveImage(index, nextIndex);
                        }}
                      >
                        <i className="bi bi-grip-horizontal" aria-hidden="true" />
                      </button>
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
