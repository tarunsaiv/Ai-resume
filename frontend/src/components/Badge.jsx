export default function Badge({ tone = "neutral", children }) {
  let cls = "badge";

  if (tone === "good") cls += " good";
  else if (tone === "warn") cls += " warn";
  else if (tone === "bad") cls += " bad";

  return <span className={cls}>{children}</span>;
}
