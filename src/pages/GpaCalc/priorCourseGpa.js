import {
  getMajorFallSubjects,
  gpaGradeMap,
  gpaGradeOptions,
} from "./majorFallData";
import {
  FRESHMEN_GPA_STORAGE_KEY,
  freshmenSubjects,
} from "./freshmenGpaData";

function readSavedGrades(storageKey) {
  const saved = localStorage.getItem(storageKey);

  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved);
  } catch (error) {
    console.error(`Failed to parse saved grades from ${storageKey}`, error);
    return null;
  }
}

function calculateSavedTotals(subjects, grades, getGradeKey) {
  if (!grades) {
    return null;
  }

  return subjects.reduce(
    (totals, subject) => {
      if (!totals) {
        return null;
      }

      const grade = grades[getGradeKey(subject)];

      if (!gpaGradeOptions.includes(grade)) {
        return null;
      }

      return {
        credits: totals.credits + subject.credits,
        weightedPoints:
          totals.weightedPoints + gpaGradeMap[grade] * subject.credits,
      };
    },
    { credits: 0, weightedPoints: 0 },
  );
}

function getSavedFreshmanTotals() {
  return calculateSavedTotals(
    freshmenSubjects,
    readSavedGrades(FRESHMEN_GPA_STORAGE_KEY),
    (subject) => subject.name,
  );
}

function getSavedMajorYearTotals(major, year) {
  return calculateSavedTotals(
    getMajorFallSubjects(major, year),
    readSavedGrades(`gpaGrades:${major}:${year}:fall`),
    (subject) => subject.id,
  );
}

export function getPriorCourseData({ major, year }) {
  const targetYear = Number(year);
  const priorCourses = [];

  if (targetYear > 1) {
    priorCourses.push({
      courseYear: "freshmen",
      totals: getSavedFreshmanTotals(),
    });
  }

  if (targetYear > 2) {
    priorCourses.push({
      courseYear: "2",
      totals: getSavedMajorYearTotals(major, "2"),
    });
  }

  const missingCourseYears = priorCourses
    .filter(({ totals }) => !totals)
    .map(({ courseYear }) => courseYear);

  if (missingCourseYears.length) {
    return { totals: null, missingCourseYears };
  }

  return {
    totals: priorCourses.reduce(
      (combined, course) => ({
        credits: combined.credits + course.totals.credits,
        weightedPoints:
          combined.weightedPoints + course.totals.weightedPoints,
      }),
      { credits: 0, weightedPoints: 0 },
    ),
    missingCourseYears: [],
  };
}
