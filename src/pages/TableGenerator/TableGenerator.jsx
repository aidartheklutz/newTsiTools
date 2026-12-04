import { useEffect, useMemo, useState } from "react";
import NavBar from "../../components/NavBar";
import "./TableGenerator.css";

const FONT_OPTIONS = [
  { label: "Overpass (стандартный)", value: "'Overpass', sans-serif" },
  { label: "Google Sans", value: "'Google Sans', sans-serif" },
  { label: "Playfair Display", value: "'Playfair Display', serif" },
  { label: "Raleway", value: "'Raleway', sans-serif" },
  { label: "Roboto Slab", value: "'Roboto Slab', serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
];

const STORAGE_KEY = "tsitools-table-generator-v1";

const createCell = (row, column) => {
  if (row === 0)
    return (
      ["Название", "Описание", "Значение"][column] ?? `Колонка ${column + 1}`
    );
  const samples = [
    ["Проект", "Презентация", "Готово"],
    ["Дедлайн", "Пятница, 16:00", "Важно"],
  ];
  return samples[row - 1]?.[column] ?? "";
};

const createTable = (rows, columns) =>
  Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns }, (_, column) => createCell(row, column)),
  );

const DEFAULT_TABLE_STATE = {
  rowCount: 2,
  columnCount: 3,
  cells: createTable(2, 3),
  accentColor: "#6655eb",
  headerTextColor: "#ffffff",
  bodyBackgroundColor: "#ffffff",
  bodyTextColor: "#211e3d",
  fontFamily: FONT_OPTIONS[0].value,
  alignment: "left",
  density: "comfortable",
  minimumRowHeight: 64,
  striped: true,
};

const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const escapeMarkdown = (value) =>
  value
    .replaceAll("\\", "\\\\")
    .replaceAll("|", "\\|")
    .replace(/\r?\n/g, "<br>");

const normalizeHex = (value) => {
  const trimmed = value.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return /^#[0-9a-fA-F]{6}$/.test(withHash) ? withHash.toLowerCase() : null;
};

const loadSavedTable = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return saved ? { ...DEFAULT_TABLE_STATE, ...saved } : DEFAULT_TABLE_STATE;
  } catch {
    return DEFAULT_TABLE_STATE;
  }
};

const mixHexColors = (base, accent, amount = 0.08) => {
  const parse = (color) =>
    [1, 3, 5].map((index) =>
      Number.parseInt(color.slice(index, index + 2), 16),
    );
  const [baseRed, baseGreen, baseBlue] = parse(base);
  const [accentRed, accentGreen, accentBlue] = parse(accent);
  const channel = (baseChannel, accentChannel) =>
    Math.round(baseChannel + (accentChannel - baseChannel) * amount)
      .toString(16)
      .padStart(2, "0");

  return `#${channel(baseRed, accentRed)}${channel(baseGreen, accentGreen)}${channel(baseBlue, accentBlue)}`;
};

function Stepper({
  label,
  value,
  onDecrease,
  onIncrease,
  decreaseLabel,
  increaseLabel,
}) {
  return (
    <div className="tablegen-stepper">
      <span>{label}</span>
      <div className="tablegen-stepper-controls">
        <button
          className="is-decrease"
          type="button"
          onClick={onDecrease}
          aria-label={decreaseLabel}
          disabled={value <= 1}
        />
        <strong aria-live="polite">{value}</strong>
        <button
          className="is-increase"
          type="button"
          onClick={onIncrease}
          aria-label={increaseLabel}
          disabled={value >= 10}
        />
      </div>
    </div>
  );
}

function ColorField({ label, value, onChange }) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleTextChange = (event) => {
    const nextValue = event.target.value;
    const normalized = normalizeHex(nextValue);
    setDraft(nextValue);
    if (normalized) onChange(normalized);
  };

  const commitTextValue = () => {
    const normalized = normalizeHex(draft);
    if (normalized) {
      setDraft(normalized);
      onChange(normalized);
    } else {
      setDraft(value);
    }
  };

  return (
    <div className="tablegen-color-field">
      <span>{label}</span>
      <span className="tablegen-color-input">
        <label
          className="tablegen-color-swatch"
          style={{ backgroundColor: value }}
          title={`Открыть выбор цвета: ${label}`}
        >
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label={`Выбрать цвет: ${label}`}
          />
        </label>
        <input
          className="tablegen-hex-input"
          type="text"
          value={draft}
          maxLength={7}
          spellCheck="false"
          aria-label={`${label}, HEX-код`}
          onChange={handleTextChange}
          onBlur={commitTextValue}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
      </span>
    </div>
  );
}

export default function TableGenerator() {
  const [initialState] = useState(loadSavedTable);
  const [rowCount, setRowCount] = useState(initialState.rowCount);
  const [columnCount, setColumnCount] = useState(initialState.columnCount);
  const [cells, setCells] = useState(initialState.cells);
  const [accentColor, setAccentColor] = useState(initialState.accentColor);
  const [headerTextColor, setHeaderTextColor] = useState(
    initialState.headerTextColor,
  );
  const [bodyBackgroundColor, setBodyBackgroundColor] = useState(
    initialState.bodyBackgroundColor,
  );
  const [bodyTextColor, setBodyTextColor] = useState(
    initialState.bodyTextColor,
  );
  const [fontFamily, setFontFamily] = useState(initialState.fontFamily);
  const [alignment, setAlignment] = useState(initialState.alignment);
  const [density, setDensity] = useState(initialState.density);
  const [minimumRowHeight, setMinimumRowHeight] = useState(
    initialState.minimumRowHeight,
  );
  const [striped, setStriped] = useState(initialState.striped);
  const [notice, setNotice] = useState("");
  const stripedColor = useMemo(
    () => mixHexColors(bodyBackgroundColor, accentColor),
    [bodyBackgroundColor, accentColor],
  );

  const tableStyle = useMemo(
    () => ({
      "--tablegen-accent": accentColor,
      "--tablegen-header-text": headerTextColor,
      "--tablegen-body-bg": bodyBackgroundColor,
      "--tablegen-body-text": bodyTextColor,
      "--tablegen-striped-bg": stripedColor,
      "--tablegen-font-family": fontFamily,
      "--tablegen-row-height": `${minimumRowHeight}px`,
      textAlign: alignment,
    }),
    [
      accentColor,
      headerTextColor,
      bodyBackgroundColor,
      bodyTextColor,
      stripedColor,
      fontFamily,
      alignment,
      minimumRowHeight,
    ],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          rowCount,
          columnCount,
          cells,
          accentColor,
          headerTextColor,
          bodyBackgroundColor,
          bodyTextColor,
          fontFamily,
          alignment,
          density,
          minimumRowHeight,
          striped,
        }),
      );
    } catch {
      // The generator still works when browser storage is unavailable.
    }
  }, [
    rowCount,
    columnCount,
    cells,
    accentColor,
    headerTextColor,
    bodyBackgroundColor,
    bodyTextColor,
    fontFamily,
    alignment,
    density,
    minimumRowHeight,
    striped,
  ]);

  const resizeTable = (nextRows, nextColumns) => {
    const safeRows = Math.min(10, Math.max(1, nextRows));
    const safeColumns = Math.min(10, Math.max(1, nextColumns));

    setCells((current) =>
      Array.from({ length: safeRows + 1 }, (_, row) =>
        Array.from(
          { length: safeColumns },
          (_, column) => current[row]?.[column] ?? createCell(row, column),
        ),
      ),
    );
    setRowCount(safeRows);
    setColumnCount(safeColumns);
  };

  const updateCell = (row, column, value) => {
    setCells((current) =>
      current.map((currentRow, rowIndex) =>
        currentRow.map((cell, columnIndex) =>
          rowIndex === row && columnIndex === column ? value : cell,
        ),
      ),
    );
  };

  const getHtml = () => {
    const cellPadding = density === "compact" ? "8px 13px" : "12px 16px";
    const fixedHeight =
      density === "fixed" ? `height:${minimumRowHeight}px;` : "";
    const header = cells[0]
      .map(
        (cell) =>
          `<th style="${fixedHeight}padding:${cellPadding};background:${accentColor};color:${headerTextColor};text-align:${alignment}">${escapeHtml(cell)}</th>`,
      )
      .join("");
    const body = cells
      .slice(1)
      .map((row, rowIndex) => {
        const background =
          striped && rowIndex % 2 ? stripedColor : bodyBackgroundColor;
        return `<tr>${row.map((cell) => `<td style="${fixedHeight}padding:${cellPadding};border-top:1px solid #d8d8e5;background:${background};color:${bodyTextColor};text-align:${alignment}">${escapeHtml(cell)}</td>`).join("")}</tr>`;
      })
      .join("");
    return `<table style="width:100%;min-width:${columnCount * 180}px;border-collapse:separate;border-spacing:0;overflow:hidden;border:1px solid #d8d8e5;font-family:${fontFamily}"><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table>`;
  };

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2400);
  };

  const copyHtml = async () => {
    try {
      await navigator.clipboard.writeText(getHtml());
      showNotice("HTML скопирован");
    } catch {
      showNotice("Не удалось скопировать HTML");
    }
  };

  const downloadText = (contents, filename, type) => {
    const url = URL.createObjectURL(new Blob([contents], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadMarkdown = () => {
    const header = `| ${cells[0].map(escapeMarkdown).join(" | ")} |`;
    const separator = `| ${cells[0].map(() => "---").join(" | ")} |`;
    const body = cells
      .slice(1)
      .map((row) => `| ${row.map(escapeMarkdown).join(" | ")} |`)
      .join("\n");
    downloadText(
      `${header}\n${separator}\n${body}\n`,
      "table.md",
      "text/markdown;charset=utf-8",
    );
    showNotice("Markdown скачан");
  };

  const clearTable = () => {
    setRowCount(2);
    setColumnCount(3);
    setCells(createTable(2, 3));
    setFontFamily(FONT_OPTIONS[0].value);
    setAccentColor(DEFAULT_TABLE_STATE.accentColor);
    setBodyBackgroundColor(DEFAULT_TABLE_STATE.bodyBackgroundColor);
    setBodyTextColor(DEFAULT_TABLE_STATE.bodyTextColor);
    showNotice("Пример таблицы восстановлен");
  };

  const downloadPng = async () => {
    await document.fonts?.ready;
    const scale = 2;
    const columnWidth = 220;
    const rowHeight =
      density === "fixed" ? minimumRowHeight : density === "compact" ? 48 : 64;
    const canvas = document.createElement("canvas");
    canvas.width = columnCount * columnWidth * scale;
    canvas.height = (rowCount + 1) * rowHeight * scale;
    const context = canvas.getContext("2d");
    context.scale(scale, scale);
    context.font = `16px ${fontFamily}`;
    context.textBaseline = "middle";

    cells.forEach((row, rowIndex) => {
      row.forEach((cell, columnIndex) => {
        const x = columnIndex * columnWidth;
        const y = rowIndex * rowHeight;
        context.fillStyle =
          rowIndex === 0
            ? accentColor
            : striped && rowIndex % 2 === 0
              ? stripedColor
              : bodyBackgroundColor;
        context.fillRect(x, y, columnWidth, rowHeight);
        context.strokeStyle = rowIndex === 0 ? accentColor : "#d8d8e5";
        context.strokeRect(x, y, columnWidth, rowHeight);
        context.fillStyle = rowIndex === 0 ? headerTextColor : bodyTextColor;
        context.font = `${rowIndex === 0 ? "700" : "400"} 16px ${fontFamily}`;
        context.textAlign = alignment;
        const textX =
          alignment === "center"
            ? x + columnWidth / 2
            : alignment === "right"
              ? x + columnWidth - 16
              : x + 16;
        const clipped = cell.length > 24 ? `${cell.slice(0, 23)}…` : cell;
        context.fillText(clipped, textX, y + rowHeight / 2);
      });
    });

    const link = document.createElement("a");
    link.download = "table.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    showNotice("PNG скачан");
  };

  return (
    <>
      <meta
        name="description"
        content="Создавайте и экспортируйте аккуратные таблицы прямо в браузере."
      />
      <NavBar />
      <main className="content tablegen-page">
        <header className="tablegen-heading">
          <h1>Конструктор таблиц</h1>
          <div className="tablegen-export" aria-label="Экспорт таблицы">
            <button
              type="button"
              className="tablegen-secondary"
              onClick={copyHtml}
            >
              <i className="bi bi-code-slash" aria-hidden="true" /> Копировать
              HTML
            </button>
            <button
              type="button"
              className="tablegen-secondary"
              onClick={downloadMarkdown}
            >
              <i className="bi bi-filetype-md" aria-hidden="true" /> Markdown
            </button>
            <button type="button" onClick={downloadPng}>
              <i className="bi bi-download" aria-hidden="true" /> Скачать PNG
            </button>
          </div>
        </header>

        {notice && (
          <div className="tablegen-notice" role="status">
            {notice}
          </div>
        )}

        <section className="tablegen-workspace">
          <aside className="tablegen-controls" aria-label="Настройки таблицы">
            <section className="tablegen-control-section">
              <div className="tablegen-section-title">
                <div>
                  <h2>Структура</h2>
                  <p>До 10 строк и столбцов</p>
                </div>
              </div>
              <div className="tablegen-steppers">
                <Stepper
                  label="Строки"
                  value={rowCount}
                  onDecrease={() => resizeTable(rowCount - 1, columnCount)}
                  onIncrease={() => resizeTable(rowCount + 1, columnCount)}
                  decreaseLabel="Уменьшить число строк"
                  increaseLabel="Увеличить число строк"
                />
                <Stepper
                  label="Столбцы"
                  value={columnCount}
                  onDecrease={() => resizeTable(rowCount, columnCount - 1)}
                  onIncrease={() => resizeTable(rowCount, columnCount + 1)}
                  decreaseLabel="Уменьшить число столбцов"
                  increaseLabel="Увеличить число столбцов"
                />
              </div>
              <button
                type="button"
                className="tablegen-clear-button tablegen-secondary"
                onClick={clearTable}
              >
                <i className="bi bi-trash3" aria-hidden="true" /> Очистить
                таблицу
              </button>
            </section>

            <section className="tablegen-control-section">
              <div className="tablegen-section-title">
                <div>
                  <h2>Оформление</h2>
                </div>
              </div>
              <div className="tablegen-fields">
                <ColorField
                  label="Фон заголовка"
                  value={accentColor}
                  onChange={setAccentColor}
                />
                <ColorField
                  label="Текст заголовка"
                  value={headerTextColor}
                  onChange={setHeaderTextColor}
                />
                <ColorField
                  label="Фон ячеек"
                  value={bodyBackgroundColor}
                  onChange={setBodyBackgroundColor}
                />
                <ColorField
                  label="Текст ячеек"
                  value={bodyTextColor}
                  onChange={setBodyTextColor}
                />
                <label>
                  <span>Шрифт</span>
                  <select
                    value={fontFamily}
                    onChange={(event) => setFontFamily(event.target.value)}
                  >
                    {FONT_OPTIONS.map((font) => (
                      <option
                        key={font.label}
                        value={font.value}
                        style={{ fontFamily: font.value }}
                      >
                        {font.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Выравнивание</span>
                  <select
                    value={alignment}
                    onChange={(event) => setAlignment(event.target.value)}
                  >
                    <option value="left">По левому краю</option>
                    <option value="center">По центру</option>
                    <option value="right">По правому краю</option>
                  </select>
                </label>
                <label>
                  <span>Плотность</span>
                  <select
                    value={density}
                    onChange={(event) => setDensity(event.target.value)}
                  >
                    <option value="comfortable">Свободная</option>
                    <option value="compact">Компактная</option>
                    <option value="fixed">Фиксированная</option>
                  </select>
                </label>
                {density === "fixed" && (
                  <label className="tablegen-height-field">
                    <span>Минимальная высота строки</span>
                    <span className="tablegen-range-control">
                      <input
                        type="range"
                        min="40"
                        max="120"
                        step="4"
                        value={minimumRowHeight}
                        onChange={(event) =>
                          setMinimumRowHeight(Number(event.target.value))
                        }
                        aria-valuetext={`${minimumRowHeight} пикселей`}
                      />
                      <output>{minimumRowHeight} px</output>
                    </span>
                  </label>
                )}
              </div>
              <div className="tablegen-toggles">
                <label>
                  <input
                    type="checkbox"
                    checked={striped}
                    onChange={(event) => setStriped(event.target.checked)}
                  />
                  <span>Чередовать строки</span>
                </label>
              </div>
            </section>
          </aside>

          <section
            className="tablegen-preview-card"
            aria-labelledby="table-preview-title"
          >
            <div className="tablegen-preview-head">
              <div>
                <h2 id="table-preview-title">Ваша таблица</h2>
                <p>Нажмите на любую ячейку, чтобы изменить текст</p>
              </div>
            </div>
            <div className="tablegen-preview-scroll">
              <div
                className="tablegen-table-wrap"
                style={{ minWidth: `${Math.max(680, columnCount * 180)}px` }}
              >
                <table
                  className={`tablegen-table ${striped ? "is-striped" : ""} is-${density}`}
                  style={tableStyle}
                >
                  <thead>
                    <tr>
                      {cells[0].map((cell, column) => (
                        <th key={`head-${column}`}>
                          <input
                            aria-label={`Заголовок столбца ${column + 1}`}
                            value={cell}
                            onChange={(event) =>
                              updateCell(0, column, event.target.value)
                            }
                          />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cells.slice(1).map((row, rowIndex) => (
                      <tr key={`row-${rowIndex}`}>
                        {row.map((cell, column) => (
                          <td key={`cell-${rowIndex}-${column}`}>
                            <input
                              aria-label={`Строка ${rowIndex + 1}, столбец ${column + 1}`}
                              value={cell}
                              onChange={(event) =>
                                updateCell(
                                  rowIndex + 1,
                                  column,
                                  event.target.value,
                                )
                              }
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </section>
      </main>
    </>
  );
}
