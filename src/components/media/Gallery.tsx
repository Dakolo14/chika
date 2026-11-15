// Placeholder stills: generated gradients standing in for render frames.
const swatches = [
  ["#ff5a36", "#1d3fbb"],
  ["#0fd1c4", "#141414"],
  ["#f5e6c8", "#b0412e"],
  ["#2b2b2b", "#d9d4c7"],
  ["#6a4cff", "#ffd166"],
  ["#111", "#0fd1c4"],
];

export default function Gallery({ columns = 3, gap = 6 }: { columns?: number; gap?: number }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap }}>
      {swatches.map(([a, b], i) => (
        <figure key={i} style={{ margin: 0 }}>
          <div
            style={{
              aspectRatio: "4 / 5",
              background: `radial-gradient(circle at ${30 + i * 9}% ${25 + i * 7}%, ${a}, ${b})`,
            }}
          />
          <figcaption style={{ fontSize: 11, marginTop: 4, opacity: 0.7 }}>still_{String(i + 1).padStart(2, "0")}.png</figcaption>
        </figure>
      ))}
    </div>
  );
}
