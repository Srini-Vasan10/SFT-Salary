// Indian numbering system number → words (client-side mirror)
const ones = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

const twoDigits = (n) => {
  if (n < 20) return ones[n];
  return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
};

const threeDigits = (n) => {
  let res = "";
  if (n >= 100) {
    res += ones[Math.floor(n / 100)] + " Hundred";
    n = n % 100;
    if (n) res += " ";
  }
  if (n) res += twoDigits(n);
  return res;
};

export const numberToIndianWords = (num) => {
  num = Math.round(Number(num) || 0);
  if (num === 0) return "Rupees Zero Only";
  const negative = num < 0;
  num = Math.abs(num);

  const crore = Math.floor(num / 10000000);
  num = num % 10000000;
  const lakh = Math.floor(num / 100000);
  num = num % 100000;
  const thousand = Math.floor(num / 1000);
  const hundred = num % 1000;

  const parts = [];
  if (crore) parts.push(threeDigits(crore) + " Crore");
  if (lakh) parts.push(twoDigits(lakh) + " Lakh");
  if (thousand) parts.push(twoDigits(thousand) + " Thousand");
  if (hundred) parts.push(threeDigits(hundred));

  return (negative ? "Minus " : "") + "Rupees " + parts.join(" ") + " Only";
};

export const formatINR = (n) => {
  const value = Number(n) || 0;
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);
};
