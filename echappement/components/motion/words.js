/*
  A heading split into words so CSS can move each one. No client JavaScript.
    mode "rise"  words lift out of a mask when the page opens (use once, for the page title)
    mode "lit"   words light up one by one as the sentence is scrolled through the screen
  Screen readers and copy/paste get the plain sentence: words are inline with real spaces.
*/
export function Words({ text, mode = "rise", as: Tag = "span", className = "", ...rest }) {
  const words = String(text).split(/\s+/).filter(Boolean);
  return (
    <Tag className={`${mode === "lit" ? "words-lit" : "words-rise"} ${className}`} style={{ "--n": words.length }} {...rest}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="w" style={{ "--i": i }}>
            {mode === "rise" ? <span>{word}</span> : word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
