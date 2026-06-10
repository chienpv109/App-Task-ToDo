const dateStr = "10 Jun";
const currentYear = new Date().getFullYear();
const parsed = new Date(`${dateStr} ${currentYear}`);
console.log("Parsed:", parsed);
console.log("toDateString:", parsed.toDateString());
