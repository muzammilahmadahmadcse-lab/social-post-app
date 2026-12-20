// Circle with the user's initial; gradient colour derived from the name so it's stable per user
export default function Avatar({ name = '?', size = 42 }) {
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 40) % 360} 70% 45%))`
      }}
    >
      {name[0].toUpperCase()}
    </div>
  );
}
