import { useEffect, useRef } from "react";
import Prism from "prismjs";
import "prismjs/components/prism-java";
import "prismjs/components/prism-python";
import "prismjs/components/prism-sql";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-json";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-css";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-bash";

const LANG_MAP = {
  plaintext: "none",
  text: "none",
  java: "java",
  python: "python",
  sql: "sql",
  javascript: "javascript",
  typescript: "typescript",
  json: "json",
  html: "markup",
  css: "css",
  markdown: "markdown",
  bash: "bash",
};

export default function CodeViewer({ content = "", language = "plaintext" }) {
  const codeRef = useRef(null);
  const prismLang = LANG_MAP[language?.toLowerCase()] || "none";
  const lines = content.split("\n");

  useEffect(() => {
    if (codeRef.current && prismLang !== "none") {
      Prism.highlightElement(codeRef.current);
    }
  }, [content, prismLang]);

  return (
    <div className="viewer-wrap">
      <div className="viewer-gutter" aria-hidden="true">
        {lines.map((_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>
      <pre className="viewer-pre">
        <code
          ref={codeRef}
          className={prismLang === "none" ? "" : `language-${prismLang}`}
        >
          {content}
        </code>
      </pre>
    </div>
  );
}