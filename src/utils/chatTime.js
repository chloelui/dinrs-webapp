const sameDay = (a, b) => a.toDateString() === b.toDateString();
const clock = (d) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const day = (d) => d.toLocaleDateString([], { month: "short", day: "numeric" });

// left column: "3:42 PM" today, otherwise "Dec 23"
export function listTime(date) {
  const d = new Date(date);
  return sameDay(d, new Date()) ? clock(d) : day(d);
}

// under a message: "3:42 PM" today, otherwise "Dec 23, 3:42 PM"
export function bubbleTime(date) {
  const d = new Date(date);
  return sameDay(d, new Date()) ? clock(d) : `${day(d)}, ${clock(d)}`;
}