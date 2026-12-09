export const MAX_PDF_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export interface PdfValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Checks whether a buffer begins with the "%PDF-" magic header
 * (allowing optional leading whitespace/BOM within the first 1024 bytes).
 */
export function hasPdfMagicSignature(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  const limit = Math.min(bytes.length - 5, 1024);
  for (let i = 0; i <= limit; i++) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

export async function validatePdfFile(file: File): Promise<PdfValidationResult> {
  if (!file) {
    return { valid: false, error: "No file was selected." };
  }

  const lowerName = file.name.toLowerCase();
  const isPdfType =
    file.type === "application/pdf" ||
    file.type === "application/x-pdf" ||
    lowerName.endsWith(".pdf");

  if (!isPdfType) {
    return {
      valid: false,
      error: "Unsupported file type. Please select a valid PDF (.pdf) file.",
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: "The selected PDF file is empty (0 bytes).",
    };
  }

  if (file.size > MAX_PDF_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: "File exceeds the 20 MB browser processing limit.",
    };
  }

  try {
    const headerSlice = await file.slice(0, 1024).arrayBuffer();
    const bytes = new Uint8Array(headerSlice);
    if (!hasPdfMagicSignature(bytes)) {
      return {
        valid: false,
        error:
          "Invalid PDF signature. This file does not appear to be a genuine PDF document.",
      };
    }
  } catch {
    return {
      valid: false,
      error: "Unable to read the selected file from disk.",
    };
  }

  return { valid: true };
}
