let busy = false;
export async function read(file) {
  if (!file || busy) throw Error("Select one file at a time.");
  if (!file.size || file.size > 5000000)
    throw Error("Choose a nonempty file under 5 MB.");
  const ext = file.name.split(".").pop().toLowerCase();
  if (
    !["txt", "pdf", "docx"].includes(ext) ||
    (file.type &&
      ![
        "application/octet-stream",
        {
          pdf: "application/pdf",
          txt: "text/plain",
          docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }[ext],
      ].includes(file.type))
  )
    throw Error("Expected PDF, DOCX or TXT.");
  busy = true;
  let task, timer, worker;
  try {
    let bytes = new Uint8Array(await file.arrayBuffer());
    let text = await Promise.race([
      new Promise(
        (_, reject) =>
          (timer = setTimeout(
            () => reject(Error("Processing timed out.")),
            30000,
          )),
      ),
      (async () => {
        if (ext === "txt")
          return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        if (ext === "docx") {
          if (bytes[0] !== 80 || bytes[1] !== 75) throw Error("Invalid DOCX.");
          worker = new Worker(new URL("./archive.js", import.meta.url), {
            type: "module",
          });
          const xml = await new Promise((resolve, reject) => {
            worker.onmessage = (e) => resolve(e.data);
            worker.onerror = () => reject(Error("Archive failed"));
            worker.postMessage(bytes);
          });
          if (!xml || /<!DOCTYPE|<!ENTITY/i.test(xml))
            throw Error("Invalid or oversized DOCX.");
          let d = new DOMParser().parseFromString(xml, "application/xml");
          if (d.querySelector("parsererror"))
            throw Error("Malformed document.");
          return [...d.getElementsByTagNameNS("*", "p")]
            .map((p) => p.textContent)
            .join("\n");
        }
        if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-")
          throw Error("Invalid PDF.");
        const pdf = await import("pdfjs-dist"),
          url = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
        pdf.GlobalWorkerOptions.workerSrc = url.default;
        task = pdf.getDocument({
          data: bytes,
          useWasm: false,
          isEvalSupported: false,
        });
        let doc = await task.promise,
          parts = [];
        if ((await doc.getMetadata()).info.EncryptFilterName)
          throw Error("Encrypted PDFs are unsupported.");
        if (doc.numPages > 100) throw Error("Maximum 100 pages.");
        for (let i = 1; i <= doc.numPages; i++) {
          let p = await doc.getPage(i),
            data = await p.getTextContent();
          parts.push(
            data.items.map((t) => t.str + (t.hasEOL ? "\n" : " ")).join(""),
          );
          if (parts.join("").length > 150000)
            throw Error("Split this PDF into smaller files.");
        }
        return parts.join("\f");
      })(),
    ]);
    if (!text.trim() || text.includes("\0") || text.length > 150000)
      throw Error("Need 1–150,000 text characters. No OCR. Try pasting text.");
    return text;
  } finally {
    busy = false;
    clearTimeout(timer);
    worker?.terminate();
    task?.destroy();
  }
}
export function download(name, data) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([data], {
      type: name.endsWith("csv") ? "text/csv" : "text/plain",
    }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
