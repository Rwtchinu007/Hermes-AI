/*
  Vector Hermes mark: an "H" drawn as one continuous line, in currentColor.
  The line gets proportionally heavier at small sizes so it stays crisp in
  the sidebar, and settles to the original fine weight when shown large.
*/
const VIEW_HEIGHT = 158;
const FINE_STROKE = 3.4;
const MAX_STROKE = 8;
const TARGET_PX = 1.15;

const MARK_PATH =
  "M-41.6 0L-51.4 0A11 11 0 0 1 -62.4 -11L-62.4 -63.4A11 11 0 0 1 -51.4 -74.4L-31.8 -74.4A11 11 0 0 1 -20.8 -63.4L-20.8 -23A11 11 0 0 0 -9.8 -12L51.4 -12A11 11 0 0 0 62.4 -23L62.4 -51.5A11 11 0 0 0 51.4 -62.5L31.8 -62.5A11 11 0 0 0 20.8 -51.5L20.8 -11A11 11 0 0 1 9.8 0L-9.8 0A11 11 0 0 0 -20.8 11L-20.8 51.5A11 11 0 0 1 -31.8 62.5L-51.4 62.5A11 11 0 0 1 -62.4 51.5L-62.4 23A11 11 0 0 1 -51.4 12L9.8 12A11 11 0 0 1 20.8 23L20.8 63.4A11 11 0 0 0 31.8 74.4L51.4 74.4A11 11 0 0 0 62.4 63.4L62.4 11A11 11 0 0 0 51.4 0L41.6 0";

const HermesGlyph = ({ size = 34, className = "" }) => {
  const stroke = Math.min(
    MAX_STROKE,
    Math.max(FINE_STROKE, (TARGET_PX * VIEW_HEIGHT) / size),
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="-79 -79 158 158"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d={MARK_PATH} stroke="currentColor" strokeWidth={stroke} />
    </svg>
  );
};

export default HermesGlyph;
