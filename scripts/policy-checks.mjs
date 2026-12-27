const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const DATE = new RegExp(`\\b(?:(\\d{1,2}) )?(${MONTHS.join("|")}) (20\\d{2})\\b`, "gi");

/** Returns a list of problems; empty means all is well. */
export function findPolicyProblems(facts, files, today) {
  const problems = [];
  for (const f of facts) {
    if (f.reviewBy <= today) problems.push(`${f.id}: review date ${f.reviewBy} has passed. Check the source, then update checked and reviewBy.`);
    if (f.status === "announced" && f.start <= today) problems.push(`${f.id}: start date ${f.start} has passed but it is still marked announced.`);
  }
  for (const { path, text } of files) {
    text.split(/\r?\n/).forEach((line, i) => {
      // "previously scheduled" describes history, which is fine.
      if (!/(?<!previously )\bscheduled\b/i.test(line) || /originally scheduled/i.test(line)) return;
      for (const [whole, day, month, year] of line.matchAll(DATE)) {
        const iso = `${year}-${String(MONTHS.indexOf(month.toLowerCase()) + 1).padStart(2, "0")}-${String(day ?? 28).padStart(2, "0")}`;
        if (iso < today) problems.push(`${path}:${i + 1} calls a past date (${whole}) "scheduled".`);
      }
    });
  }
  return problems;
}
