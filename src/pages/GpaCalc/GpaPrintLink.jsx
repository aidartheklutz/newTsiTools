import { useEffect, useRef, useState } from "react";
import colorLogo from "../../assets/for-color-print.png";
import grayscaleLogo from "../../assets/for-grayscale-print.png";
import {
  PROFILE_STORAGE_KEY,
  readStoredValue,
} from "../ProfilePage/profileData";

function readProfileName() {
  const profile = readStoredValue(PROFILE_STORAGE_KEY, null);
  const fullName = typeof profile?.name === "string" ? profile.name.trim() : "";
  return fullName || null;
}

function PrintDocument({ title, overallGpa, tables, colorMode }) {
  const isColor = colorMode === "color";
  const printTitle = title.replaceAll("Калькулятор GPA", "Прогноз GPA");
  const studentName = readProfileName();

  return (
    <article className={`gpa-print-document ${isColor ? "is-color" : "is-grayscale"}`}>
      <header className="gpa-print-header">
        <img src={isColor ? colorLogo : grayscaleLogo} alt="TSITools" />
        <h1>{printTitle}</h1>
      </header>
      <p className="gpa-print-disclaimer">
        Прогноз, составленный на TSITools: tsitools.vercel.app
      </p>
      {studentName && (
        <p className="gpa-print-profile">Имя студента: {studentName}</p>
      )}
      <p className="gpa-print-overall">Общий GPA: {overallGpa}</p>
      {tables.map((table) => (
        <section className="gpa-print-semester" key={table.title}>
          <h2>{table.title}</h2>
          <table>
            <thead>
              <tr>
                <th>Предмет</th>
                <th>Кредиты</th>
                <th>Оценка</th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={`${table.title}-${row.name}`}>
                  <td>{row.name}</td>
                  <td>{row.credits}</td>
                  <td>{row.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="gpa-print-semester-score">GPA: {table.gpa}</p>
        </section>
      ))}
    </article>
  );
}

export function GpaPrintLink({ title, overallGpa, tables }) {
  const [isChoiceOpen, setIsChoiceOpen] = useState(false);
  const [printMode, setPrintMode] = useState(null);
  const firstChoiceRef = useRef(null);
  const triggerRef = useRef(null);
  const controlRef = useRef(null);

  useEffect(() => {
    if (!isChoiceOpen) return undefined;

    firstChoiceRef.current?.focus();
    const manageDialogKeys = (event) => {
      if (event.key === "Escape") {
        setIsChoiceOpen(false);
        triggerRef.current?.focus();
      }
    };
    const closeOnOutsideClick = (event) => {
      if (!controlRef.current?.contains(event.target)) setIsChoiceOpen(false);
    };
    document.addEventListener("keydown", manageDialogKeys);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", manageDialogKeys);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [isChoiceOpen]);

  useEffect(() => {
    if (!printMode) return undefined;

    let printTimer;
    let cancelled = false;
    const printableImage = document.querySelector(".gpa-print-document img");
    Promise.all([
      Promise.resolve(printableImage?.decode?.()).catch(() => undefined),
      document.fonts?.load?.('11pt "Onest"') ?? Promise.resolve(),
    ])
      .then(() => {
        if (!cancelled) printTimer = window.setTimeout(() => window.print(), 50);
      })
      .catch(() => {
        if (!cancelled) printTimer = window.setTimeout(() => window.print(), 50);
      });
    const clearPrintMode = () => {
      setPrintMode(null);
      triggerRef.current?.focus();
    };
    window.addEventListener("afterprint", clearPrintMode, { once: true });

    return () => {
      cancelled = true;
      window.clearTimeout(printTimer);
      window.removeEventListener("afterprint", clearPrintMode);
    };
  }, [printMode]);

  const choosePrintMode = (mode) => {
    setIsChoiceOpen(false);
    setPrintMode(mode);
  };

  return (
    <>
      <div className="gpa-print-control" ref={controlRef}>
        <a
          ref={triggerRef}
          href="#print-options"
          className="gpa-print-link"
          aria-expanded={isChoiceOpen}
          aria-controls="gpa-print-options"
          onClick={(event) => {
            event.preventDefault();
            setIsChoiceOpen((isOpen) => !isOpen);
          }}
        >
          <i className="bi bi-printer" aria-hidden="true" />
          <span>Печать</span>
        </a>

        {isChoiceOpen && (
          <div
            className="gpa-print-modal"
            id="gpa-print-options"
            role="group"
            aria-label="Выберите оформление печати"
          >
            <button
              ref={firstChoiceRef}
              type="button"
              className="gpa-print-choice gpa-print-choice-grayscale"
              onClick={() => choosePrintMode("grayscale")}
            >
              Чёрно-белый
            </button>
            <button
              type="button"
              className="gpa-print-choice gpa-print-choice-color"
              onClick={() => choosePrintMode("color")}
            >
              <span>Цветной</span>
            </button>
          </div>
        )}
      </div>

      {printMode && (
        <PrintDocument
          title={title}
          overallGpa={overallGpa}
          tables={tables}
          colorMode={printMode}
        />
      )}
    </>
  );
}
