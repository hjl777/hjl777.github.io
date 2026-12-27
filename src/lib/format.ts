// The home page sets asides with commas and ranges with "to". Paper titles and
// venues are shown exactly as published and never pass through here.
export const plain = (text: string) => text.replace(/\s+—\s+/g, ', ');

/** "2025.03.01 – 2026.02.28" -> "2025.03 to 2026.02" */
export const range = (period: string) =>
  period
    .replace(/(\d{4}\.\d{2})\.\d{2}/g, '$1')
    .replace(/\s*–\s*Present/, ' to present')
    .replace(/\s*–\s*/, ' to ');
