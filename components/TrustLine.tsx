// The site-wide trust line ("33+ private days arranged · ★★★★★ on Google").
// The five stars live inside the text, so they always sit next to "on Google";
// this only paints them in the place's own star style.
const STARS = "★★★★★";

export default function TrustLine({
  text,
  starsClassName,
  stars = STARS,
}: {
  text: string;
  starsClassName?: string;
  stars?: string;
}) {
  const i = text.indexOf(STARS);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className={starsClassName} role="img" aria-label="five stars">
        {stars}
      </span>
      {text.slice(i + STARS.length)}
    </>
  );
}
