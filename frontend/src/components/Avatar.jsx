// Circle with the user's initial; colour derived from the name
export default function Avatar({ name }) {
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return <div className="avatar" style={{ background: `hsl(${hue} 60% 50%)` }}>{name[0].toUpperCase()}</div>;
}
