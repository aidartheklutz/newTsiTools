import React from "react";
import NavBar from "../../components/NavBar";
import { NavLink } from "react-router";
import { gpaMajors } from "./majorFallData";
import {
  PROFILE_STORAGE_KEY,
  readStoredValue,
} from "../ProfilePage/profileData";
import "./GpaCalc.css";

function GpaCalc() {
  const profile = readStoredValue(PROFILE_STORAGE_KEY, null);
  const preferredMajor =
    profile && (profile.course === "2" || profile.course === "3")
      ? String(profile.major).toLowerCase()
      : "";
  const orderedMajors = preferredMajor
    ? [...gpaMajors].sort((left, right) => {
        if (left.slug === preferredMajor) return -1;
        if (right.slug === preferredMajor) return 1;
        return 0;
      })
    : gpaMajors;

  return (
    <>
      <meta name="description" content="Калькулятор GPA"></meta>
      <NavBar />
      <div className="content">
        <div className="gpa-choice-page">
          <h1>Калькулятор GPA</h1>
          <p>Выберите свой курс и направление.</p>

          <div className="freshmen-choice">
            <NavLink to="/gpa/freshmen" className="button-link">
              Первокурсники
            </NavLink>
          </div>

          <div className="major-choice-grid">
            {orderedMajors.map((major) => (
              <section className="major-choice" key={major.slug}>
                <h2>
                  <i
                    className={`bi ${major.iconClass}`}
                    aria-hidden="true"
                  />
                  {major.label}
                </h2>
                <div className="major-choice-buttons">
                  <NavLink to={`/gpa/${major.slug}/2`} className="button-link">
                    Второй курс
                  </NavLink>
                  <NavLink to={`/gpa/${major.slug}/3`} className="button-link">
                    Третий курс
                  </NavLink>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default GpaCalc;
