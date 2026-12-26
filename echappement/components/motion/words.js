/*
  A heading split into words so CSS can lift each one out of a mask when the page opens. Use it
  once per page, for the title. No client JavaScript. Screen readers and copy/paste get the
  plain sentence: words are inline with real spaces.
*/
export function Words({ text, as: Tag = "span", className = "", ...rest }) {
  const words = String(text).split(/\s+/).filter(Boolean);
  return (
    <Tag className={`words-rise ${className}`} {...rest}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="w" style={{ "--i": i }}>
            <span>{word}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}
