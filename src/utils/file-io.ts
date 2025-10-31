/**
 * Save a file to disk.
 * Uses the File System Access API if available, otherwise falls back to a legacy anchor tag download.
 */
export async function saveFile(
  content: string,
  filename: string,
  options: FilePickerOptions
): Promise<void> {
  if (typeof window.showSaveFilePicker === "function") {
    const fileSystemHandle = await window.showSaveFilePicker({
      ...options,
      suggestedName: filename,
    });
    const file = await fileSystemHandle.createWritable();
    await file.write(content);
    await file.close();
    return;
  }

  // Fallback
  const blob = new Blob([content], { type: "application/json" }); // Assuming JSON based on usage, but could use options to be more generic if needed.
  // For now, based on shared.ts, it's 'application/json'.
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Open a file from disk.
 * Uses the File System Access API if available, otherwise falls back to a hidden file input.
 */
export async function openFile(options: FilePickerOptions): Promise<File> {
  if (typeof window.showOpenFilePicker === "function") {
    const [fileHandle] = await window.showOpenFilePicker(options);
    return await fileHandle.getFile();
  }

  // Fallback
  return new Promise((resolve, reject) => {
    const input = document.createElement("input");
    input.type = "file";

    // Convert accept options to input accept string
    if (options.types) {
      // input.accept = options.types.flatMap((type) => Object.keys(type.accept ?? {})).join(",");
    }

    input.onchange = () => {
      const file = input.files?.[0];
      if (file) {
        resolve(file);
      } else {
        // Technically this branch might not be reached easily on 'change' if no file picked,
        // but handling it just in case.
        reject(new DOMException("No file selected", "AbortError"));
      }
    };

    // There isn't a reliable cross-browser way to detect cancel on file input.
    // However, if the user doesn't pick anything, the promise will just stay pending.
    // In many UI flows this is acceptable as "doing nothing".
    input.click();
  });
}
