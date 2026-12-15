// Hora por extenso ("três e quinze", "quarter past three").

const PT_HOURS = ["meia-noite", "uma", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "meio-dia"];
const PT_UNITS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
const PT_TENS = { 20: "vinte", 30: "trinta", 40: "quarenta", 50: "cinquenta" };

const EN_HOURS = ["midnight", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "noon"];
const EN_UNITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = { 20: "twenty", 30: "thirty", 40: "forty", 50: "fifty" };

function number(n, units, tens, joiner) {
  if (n < 20) return units[n];
  const ten = Math.floor(n / 10) * 10;
  return n % 10 ? `${tens[ten]}${joiner}${units[n % 10]}` : tens[ten];
}

// 0 → meia-noite, 12 → meio-dia, demais horas no relógio de 12.
const hourIndex = (h) => (h === 0 || h === 12 ? h : h % 12);

function portuguese(h, m) {
  const hour = PT_HOURS[hourIndex(h)];
  if (m === 0) {
    if (h === 0 || h === 12) return hour;
    return `${hour} ${h % 12 === 1 ? "hora" : "horas"}`;
  }
  if (m === 30) return `${hour} e meia`;
  if (m >= 40 && m % 5 === 0) {
    const next = (h + 1) % 24;
    const index = hourIndex(next);
    const article = index === 12 ? "o" : index === 1 || index === 0 ? "a" : "as";
    return `${number(60 - m, PT_UNITS, PT_TENS, " e ")} para ${article} ${PT_HOURS[index]}`;
  }
  return `${hour} e ${number(m, PT_UNITS, PT_TENS, " e ")}`;
}

function english(h, m) {
  const hour = EN_HOURS[hourIndex(h)];
  const special = h === 0 || h === 12;
  if (m === 0) return special ? hour : `${hour} o'clock`;
  if (m === 30) return `half past ${hour}`;
  if (m > 30) {
    const next = EN_HOURS[hourIndex((h + 1) % 24)];
    const left = 60 - m;
    return `${left === 15 ? "quarter" : number(left, EN_UNITS, EN_TENS, "-")} to ${next}`;
  }
  return `${m === 15 ? "quarter" : number(m, EN_UNITS, EN_TENS, "-")} past ${hour}`;
}

/** Texto da hora por extenso (h em 0–23). */
export function timeInWords(h, m, lang = "pt") {
  const text = String(lang).toLowerCase().startsWith("pt") ? portuguese(h, m) : english(h, m);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
