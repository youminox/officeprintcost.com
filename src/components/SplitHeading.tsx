export default function SplitHeading({
  text,
  accent,
  as = "h2",
  className = "section-title",
}: {
  text: string;
  accent?: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const Tag = as;
  const words = text.split(" ");
  return (
    <Tag className={`split ${className}`} data-reveal>
      {words.map((w, i) => (
        <span key={i} style={{ ["--i" as string]: i }}>
          {w}
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
      {accent && (
        <>
          {" "}
          <span
            className="text-gradient"
            style={{ ["--i" as string]: words.length }}
          >
            {accent}
          </span>
        </>
      )}
    </Tag>
  );
}
