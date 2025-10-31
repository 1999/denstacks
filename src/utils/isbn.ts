/**
 * Branded type for validated ISBN-10 strings.
 * We don't use ISBN-10 in the app, but it's useful to have it for API responses.
 */
type ISBN10 = string & { readonly __brand: "ISBN10" };

// Branded type for validated ISBN-13 strings
export type ISBN13 = string & { readonly __brand: "ISBN13" };

/**
 * Remove dashes and spaces from ISBN. Works with both ISBN-10 and ISBN-13.
 */
const cleanIsbn = (isbn: string): string => {
  return isbn.replace(/[-\s]/g, "");
};

/**
 * Validate ISBN-10 format (10 digits, last can be X)
 */
const isValidIsbn10 = (isbn: string): isbn is ISBN10 => {
  return /^\d{9}[\dX]$/i.test(isbn);
};

/**
 * Convert ISBN-10 to ISBN-13
 * Prepends "978" and recalculates the check digit
 */
const isbn10ToIsbn13 = (isbn: ISBN10): ISBN13 => {
  // Take first 9 digits, prepend 978
  const base = "978" + isbn.slice(0, 9);

  // Calculate new check digit using ISBN-13 algorithm
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(base[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const checkDigit = (10 - (sum % 10)) % 10;

  const isbn13 = base + checkDigit;
  if (!isValidIsbn13(isbn13)) {
    throw new Error("Could not convert valid ISBN-10 to ISBN-13");
  }

  return isbn13;
};

/**
 * Validate ISBN-13 format.
 * Accept any 13-digit number to support books with generic EAN-13 barcodes
 * that don't use the standard 978/979 Bookland prefix.
 */
export const isValidIsbn13 = (isbn: string): isbn is ISBN13 => {
  return /^\d{13}$/.test(isbn);
};

/**
 * Extract ISBN-13 from an array of ISBNs provided by API response.
 * Returns the first valid ISBN-13 found, or converts the first valid ISBN-10
 */
export const extractIsbn13FromArray = (isbns: string[]): ISBN13 | null => {
  for (const isbn of isbns) {
    const clean = cleanIsbn(isbn);

    if (isValidIsbn13(clean)) {
      return clean;
    }

    if (isValidIsbn10(clean)) {
      return isbn10ToIsbn13(clean);
    }
  }

  return null;
};
