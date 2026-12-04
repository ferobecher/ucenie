import type { Dict } from "./sk";

const pl = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const en: Dict = {
  locale: "en-GB",
  site: "Učenie",
  siteTitle: "Učenie: your whole degree as one matrix",
  siteAbout: "A study notebook for the Information Technology in Material Science programme at VŠB-TUO: chapters, tests, calendar and progress.",
  skip: "Skip to content",
  mainNav: "Main navigation",
  theme: "Switch between light and dark mode",
  language: "Language",
  subjects: "Subjects",
  calendar: "Calendar",
  progress: "Progress",
  saveFailed: "The browser refused to save your changes. Free up some space or leave private mode, or you will lose them when you close the page.",
  footer: "Your results are stored only in this browser. You can download a backup on the Progress page.",
  notFound: { title: "This page does not exist", text: "The chapter may have been renamed. You will find it in the list of subjects.", open: "Open subjects" },

  semester: (n) => `Semester ${n}`,
  semShort: (n) => `Sem ${n}`,
  credits: (n) => pl(n, "ECTS credit"),
  doneOf: (a, n) => `${a} of ${pl(n, "chapter")} done`,
  days: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  todayIs: (d) => `Today is ${d}`,
  inDays: (n) => (n === 0 ? "today" : n === 1 ? "tomorrow" : n < 0 ? "in progress" : `in ${n} days`),

  home: {
    h1: "Your whole degree as one matrix",
    lead: (p) => `${p}, VŠB-TUO. A column is a semester, an entry is a subject. Behind each one are chapters, tests and your results.`,
    resume: "Continue", start: "Start",
    teaching: (sem, week, left) => `Semester ${sem}, week ${week}. Teaching ends in ${pl(left, "day")}.`,
    exams: (sem, left) => `Semester ${sem}, exam period. ${pl(left, "day")} left.`,
    free: (sem) => `Semester ${sem}, break between semesters.`,
    readout: (a, n) => `${a} of ${pl(n, "chapter")} done`,
    noChaptersYet: "no chapters yet", noChapters: "no chapters",
    ready: "with content", outline: "outline", later: "later",
    thisWeek: (c) => `This week: ${c}`,
    allSubjects: "All semesters and subjects",
    upcoming: "Coming up", nothing: "The calendar is empty.", openCalendar: "Open the calendar and add a date",
  },

  plan: {
    lead: ["6 semesters. The list follows the ", "2025/2026 study plan in Edison", "; if your plan differs, Edison is right."],
    now: "right now", optional: "Compulsory electives",
  },

  subject: {
    noOutline: "This subject has no outline yet. It will be added when you get to it.",
    hours: (h) => `hours per week ${h}`, edison: "Subject in Edison",
    chapters: "Chapters", tests: "Tests and revision", points: "My points from school",
    dates: "Dates", noDates: "You have no dates for this subject yet.", addDate: "Add a date",
    tag: { z1: "credit test 1", z2: "credit test 2", sk: "exam" },
    doneOf: (a, n) => `${a} of ${pl(n, "chapter")} done`,
    done: "done", thisWeek: "this week", outline: "outline",
    quiz: (a, n) => `mini-test ${a}/${n}`, topics: (a, n) => `topics ${a}/${n}`,
    min: (n) => ` (min. ${n})`,
    need: (exam, n) => `You need at least ${n} ${exam ? "in the exam" : "for the credit"}.`,
    have: (n) => `You have ${n}, the minimum is met.`, missing: (n) => `${n} missing.`,
    enoughE: "You have enough points for grade E.", missingE: (n) => `${n} more to reach 51 points for grade E.`,
    attempts: (n, best) => `${pl(n, "attempt")} at a test or exam, the best at ${best}%.`,
  },

  chapter: {
    week: (n) => `Week ${n}`, chapter: (n) => `Chapter ${n}`,
    outlineOnly: "This chapter is only an outline so far. Tick off what you already know.",
    notTranslated: "This chapter has not been translated yet, so it is in Slovak.",
    more: "More chapters", list: (s) => `Chapters: ${s}`,
    isDone: "Chapter done", markDone: "Mark as done",
  },

  video: {
    title: "Video", play: (t) => `Play the video ${t}`, open: "Open on YouTube", other: "Another explanation of the same topic",
    lang: { sk: "in Slovak", cs: "in Czech", en: "in English" },
  },

  quiz: {
    attempts: (last, best, max) => `Last attempt ${last}/${max}, best ${best}/${max}.`,
    ok: "correct", bad: "wrong", check: "Check the test", retry: "Try again",
    score: (ok, n) => `${ok} of ${n} correct.`,
    great: "You know the theory.", good: "A good base, go through your mistakes.", poor: "Go back to the theory and try again.",
    answered: (a, n) => `Answered ${a} of ${n}.`,
  },

  exam: {
    saved: (a, max) => `Saved: ${a} of ${max}.`,
    passed: (min) => `That would pass the exam, the minimum is ${min}.`,
    failed: (min) => `Below the minimum of ${min} points. Look at the problems where you are missing the most points.`,
    timeUp: "Time!", pause: "Pause", resume: "Continue", start: "Start the timer", reset: "Reset the timer",
    best: (best, max, n) => `Best result ${best}/${max}, attempts: ${n}.`,
    myPoints: "My points", outOf: (n) => `of ${n}`, save: "Save the result",
    draft: "Points are saved as you go and added up when you save the result.", empty: "Mark your problems or tick the theory.",
  },

  cal: {
    source: ["School dates come from the ", "FMT 2026/2027 schedule", ". The number on the left is the teaching week."],
    kinds: { skuska: "Exam", zapocet: "Credit", odovzdanie: "Deadline", ucenie: "Study", ine: "Other" },
    errTitle: "Enter a name.", errDate: "Choose a date.", errEnd: "The end is before the start.",
    name: "Name", namePh: "Linear algebra exam", kind: "Type", subject: "Subject", none: "None",
    date: "Date", time: "Time", end: "End, if it lasts several days", note: "Note", notePh: "Room, what to bring",
    save: "Save the date", cancel: "Cancel", today: "Today", prev: "Previous month", next: "Next month",
    weekNo: (n) => `Teaching week ${n}`, studied: "Day with studying",
    steps: (n) => `On this day: ${pl(n, "study step")} (answers and finished chapters).`,
    empty: "You have nothing planned for this day.", official: "FMT schedule", range: (a, b) => `${a} to ${b}`,
    edit: "Edit", remove: "Delete", confirm: (t) => `Delete “${t}”?`, add: "Add a date",
  },

  prog: {
    when: "Days with studying",
    active: (n) => `In the last 16 weeks: ${pl(n, "day")} with studying.`,
    noActivity: "When you answer your first question or finish a chapter, today will be coloured in here.",
    activityLabel: (n) => `Activity over 16 weeks, ${pl(n, "active day")}`,
    repeat: "What to revise", wrong: (n) => pl(n, "wrong answer"),
    noWrong: "Chapters with wrong answers will show up here. They disappear once you correct them.",
    subject: "Subject", chapters: "Chapters", share: "Share", correct: "Correct answers", of: (a, n) => `${a} of ${n}`,
    tests: "Tests and simulations", at: "When", test: "Test", result: "Result",
    noTests: ["No attempts yet. Try the ", "big linear algebra test", "."],
    backup: "Backup",
    backupAbout: "Your results, points and dates are only in this browser. If you clear its data, they are gone. Use the file to move them to another device.",
    download: "Download a backup", upload: "Load a backup", clear: "Delete everything",
    downloaded: "The backup is downloaded.", loaded: "The backup is loaded.", badFile: "This file is not a backup from this site. Nothing has changed.",
    confirmLoad: "The backup will replace all results in this browser. Continue?",
    confirmClear: "Really delete all results, points and dates? This cannot be undone.", cleared: "Everything is deleted.",
  },
};
