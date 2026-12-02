export const gpaGradeMap = {
  A: 4,
  "A-": 3.67,
  "B+": 3.33,
  B: 3,
  "B-": 2.67,
  "C+": 2.33,
  C: 2,
  "C-": 1.67,
  "D+": 1.33,
  D: 1,
  "D-": 0.67,
  F: 0,
};

export const gpaGradeOptions = Object.keys(gpaGradeMap);

export const gpaMajors = [
  { slug: "sest", label: "SEST", iconClass: "bi-motherboard-fill" },
  { slug: "dht", label: "DHT", iconClass: "bi-palette-fill" },
  { slug: "sfht", label: "SFHT", iconClass: "bi-bar-chart-fill" },
  { slug: "ehi", label: "EHI", iconClass: "bi-currency-exchange" },
  { slug: "dmdt", label: "DMDT", iconClass: "bi-lightbulb-fill" },
  { slug: "ecol", label: "ECOL", iconClass: "bi-leaf-fill" },
];

export const courseYearLabels = {
  2: "второй курс",
  3: "третий курс",
};

const secondYearFallSubjects = [
  {
    id: "3d-design",
    name: "3D моделирование в дизайне",
    credits: 4,
    majors: ["dht"],
  },
  {
    id: "fine-art-design",
    name: "Изобразительное искусство в дизайне",
    credits: 6,
    majors: ["dht"],
  },
  {
    id: "sound-art-design",
    name: "Искусство звука и дизайн",
    credits: 3,
    majors: ["dht"],
  },
  {
    id: "photography-art-design",
    name: "Искусство фотографии и дизайн",
    credits: 3,
    majors: ["dht"],
  },
  {
    id: "design-design-thinking",
    name: "Основы дизайна и дизайн мышление",
    credits: 4,
    majors: ["dht"],
  },
  {
    id: "screenwriting",
    name: "Сценарное мастерство",
    credits: 3,
    majors: ["dht"],
  },
  {
    id: "creative-thinking-human-intelligence",
    name: "Креативное мышление и человеческий интеллект",
    credits: 3,
    majors: ["dht", "ehi", "dmdt"],
  },
  {
    id: "design-thinking",
    name: "Дизайн-мышление",
    credits: 4,
    majors: ["dmdt"],
  },
  {
    id: "emotional-learning",
    name: "Эмоциональное обучение",
    credits: 3,
    majors: ["dmdt"],
  },
  {
    id: "business-modeling",
    name: "Бизнес-моделирование",
    credits: 3,
    majors: ["dmdt", "ehi", "sfht"],
  },
  {
    id: "business-microeconomics",
    name: "Микроэкономика для бизнеса",
    credits: 3,
    majors: ["dmdt", "ehi", "sfht"],
  },
  {
    id: "innovation-history-logic-trends",
    name: "Инновации: история, логика, тренды",
    credits: 3,
    majors: ["dmdt", "ehi"],
  },
  {
    id: "digital-cartography-arcgis",
    name: "Digital cartography and Arcgis General Theory",
    credits: 6,
    majors: ["ecol"],
  },
  {
    id: "green-architecture",
    name: "Зелёная архитектура",
    credits: 3,
    majors: ["ecol"],
  },
  {
    id: "general-ecology-sustainable-development",
    name: "Общая экология и устойчивое развитие",
    credits: 6,
    majors: ["ecol"],
  },
  {
    id: "ecological-economics",
    name: "Экологическая экономика",
    credits: 3,
    majors: ["ecol"],
  },
  {
    id: "linear-algebra-analytic-geometry",
    name: "Линейная алгебра и аналитическая геометрия",
    credits: 6,
    majors: ["ecol", "sest", "sfht"],
  },
  {
    id: "entrepreneurship-history-logic",
    name: "История и логика предпринимательства",
    credits: 3,
    majors: ["ehi"],
  },
  { id: "marketing", name: "Маркетинг", credits: 3, majors: ["ehi"] },
  {
    id: "startup-management",
    name: "Стартап-менеджмент",
    credits: 3,
    majors: ["ehi", "sfht"],
  },
  {
    id: "algorithms-data-structures",
    name: "Алгоритмы и структуры данных",
    credits: 6,
    majors: ["sest"],
  },
  {
    id: "math-machine-learning",
    name: "Математика для машинного обучения",
    credits: 3,
    majors: ["sest"],
  },
  {
    id: "object-oriented-programming",
    name: "Объектно-ориентированное программирование",
    credits: 3,
    majors: ["sest"],
  },
  {
    id: "web-development",
    name: "Основы веб-разработки",
    credits: 3,
    majors: ["sest"],
  },
  {
    id: "machine-learning-basics",
    name: "Основы машинного обучения",
    credits: 4,
    majors: ["sest"],
  },
  {
    id: "accounting",
    name: "Бухгалтерский учёт",
    credits: 4,
    majors: ["sfht"],
  },
  {
    id: "english-composition-1",
    name: "English composition",
    credits: 6,
    majors: [],
  },
  {
    id: "academic-reading-writing-1",
    name: "Академическое чтение и письмо",
    credits: 3,
    majors: [],
  },
  {
    id: "data-analysis-visualization-1",
    name: "Анализ и визуализация данных",
    credits: 4.5,
    majors: [],
  },
  {
    id: "project-management",
    name: "Управление проектами",
    credits: 3,
    majors: [],
  },
];

const thirdYearFallSubjects = [
  { id: "fys-1", name: "FYS", credits: 6, majors: [] },
  {
    id: "geodata-environmental-impact",
    name: "Geodata and Environmental Impact Assessment",
    credits: 3,
    majors: ["ecol"],
  },
  {
    id: "green-spaces-urban-development",
    name: "Green Spaces in Urban Development",
    credits: 3,
    majors: ["ecol"],
  },
  { id: "ux-ui-design", name: "UX/UI-дизайн", credits: 6, majors: ["dht"] },
  {
    id: "data-analysis-visualization-3",
    name: "Анализ и визуализация данных",
    credits: 6,
    majors: [],
  },
  {
    id: "market-analysis",
    name: "Анализ рынков",
    credits: 3,
    majors: ["ehi", "sfht", "dmdt"],
  },
  {
    id: "animation-video",
    name: "Анимация и создание видео",
    credits: 4,
    majors: ["dht"],
  },
  { id: "databases", name: "Базы данных", credits: 4, majors: ["sest"] },
  {
    id: "business-law-taxes-ehi",
    name: "Бизнес-право и налоги",
    credits: 6,
    majors: ["ehi"],
  },
  {
    id: "business-law-taxes-sfht",
    name: "Бизнес-право и налоги",
    credits: 3,
    majors: ["sfht"],
  },
  {
    id: "business-ethics-communications",
    name: "Бизнес-этика и коммуникации",
    credits: 3,
    majors: ["ehi"],
  },
  {
    id: "visual-thinking",
    name: "Визуальное мышление",
    credits: 3,
    majors: ["dmdt"],
  },
  {
    id: "deep-learning-ai",
    name: "Глубокое обучение и искусственный интеллект",
    credits: 6,
    majors: ["sest"],
  },
  {
    id: "data-storytelling-visualization",
    name: "Дата-сторителлинг и визуализация",
    credits: 3,
    majors: [],
  },
  {
    id: "design-anthropology",
    name: "Дизайн-антропология",
    credits: 3,
    majors: ["dmdt"],
  },
  { id: "marketing", name: "Маркетинг", credits: 3, majors: ["dmdt"] },
  {
    id: "business-math",
    name: "Математика для бизнеса",
    credits: 6,
    majors: ["sfht"],
  },
  {
    id: "math-physics-ecology",
    name: "Математика и физика для экологии и энергоэффективности",
    credits: 6,
    majors: ["ecol"],
  },
  {
    id: "new-entrepreneurship",
    name: "Новое предпринимательство: виды и тренды",
    credits: 3,
    majors: ["ehi"],
  },
  {
    id: "cinematography-basics",
    name: "Основы кинематографии",
    credits: 3,
    majors: ["dht"],
  },
  {
    id: "responsible-citizenship",
    name: "Ответственное гражданство и служение обществу",
    credits: 3,
    majors: [],
  },
  {
    id: "software-engineering-data-science",
    name: "Программная инженерия для науки о данных",
    credits: 5,
    majors: ["sest"],
  },
  {
    id: "product-management",
    name: "Продакт-менеджмент",
    credits: 3,
    majors: ["dmdt"],
  },
  {
    id: "project-financing-ehi",
    name: "Проектное финансирование",
    credits: 3,
    majors: ["ehi"],
  },
  {
    id: "project-financing-feasibility-sfht",
    name: "Проектное финансирование и ТЭО (Основы финансов: финансовое моделирование)",
    credits: 3,
    majors: ["sfht"],
  },
  {
    id: "prototyping-testing-dht",
    name: "Прототипирование и тестирование",
    credits: 3,
    majors: ["dht"],
  },
  {
    id: "prototyping-testing-dmdt",
    name: "Прототипирование и тестирование",
    credits: 4,
    majors: ["dmdt"],
  },
  {
    id: "service-design",
    name: "Сервис дизайн",
    credits: 3,
    majors: ["dmdt"],
  },
  {
    id: "startup-resources",
    name: "Стартап ресурсы: модели и тренды",
    credits: 3,
    majors: ["ehi", "sfht"],
  },
  {
    id: "managerial-accounting-startups",
    name: "Управленческий учёт для стартапов",
    credits: 3,
    majors: ["ehi", "sfht"],
  },
  {
    id: "financial-accounting",
    name: "Финансовый учёт",
    credits: 3,
    majors: ["sfht"],
  },
  {
    id: "energy-efficiency-buildings-renewables",
    name: "Энергоэффективность зданий и возобновляемые источники энергии",
    credits: 6,
    majors: ["ecol"],
  },
];

const fallSubjectsByYear = {
  2: secondYearFallSubjects,
  3: thirdYearFallSubjects,
};

export function getMajorFallSubjects(majorSlug, year) {
  const subjects = fallSubjectsByYear[year] ?? [];

  return subjects
    .map((subject, sourceOrder) => ({ ...subject, sourceOrder }))
    .filter(
      (subject) =>
        subject.majors.length === 0 || subject.majors.includes(majorSlug),
    )
    .sort(
      (left, right) =>
        right.credits - left.credits || left.sourceOrder - right.sourceOrder,
    )
    .map(({ id, name, credits }) => ({ id, name, credits }));
}
