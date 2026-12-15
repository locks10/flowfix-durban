import { Fragment } from "react";

/** Splits text into masked words that slide up when `.split` gets `.is-in`. */
export function Split({
  text,
  className = "",
  delay = 0,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "span" | "h1" | "h2" | "h3" | "p";
}) {
  const lines = text.split("\n");
  let i = 0;
  return (
    <Tag className={`split ${className}`} style={{ ["--d" as string]: `${delay}ms` }} aria-label={text.replace(/\n/g, " ")}>
      {lines.map((line, li) => (
        <Fragment key={li}>
          {line.split(" ").map((word, wi) => (
            <Fragment key={wi}>
              <span className="w" aria-hidden>
                <span style={{ ["--i" as string]: i++ }}>{word}</span>
              </span>{" "}
            </Fragment>
          ))}
          {li < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </Tag>
  );
}
