import { unzipSync, strFromU8 } from "fflate";
onmessage = ({ data }) => {
  try {
    let count = 0;
    const xml = unzipSync(data, {
      filter: (f) => {
        if (/^([/\\]|[A-Za-z]:)|(^|[/\\])\.\.([/\\]|$)/.test(f.name))
          throw Error("Unsafe archive path");
        return (
          f.name === "word/document.xml" &&
          ++count === 1 &&
          f.originalSize <= 4000000 &&
          f.originalSize <= 200 * f.size
        );
      },
    })["word/document.xml"];
    postMessage(
      xml && count === 1 && xml.length <= 4000000 ? strFromU8(xml) : null,
    );
  } catch {
    postMessage(null);
  }
};
