import { getInitials } from '../utils/constants';

export default function Avatar({ src, name = '', size = 48 }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="avatar"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(13, Math.round(size * 0.36)),
      }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}
