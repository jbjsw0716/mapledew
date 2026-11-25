export function Sticker({ name, size = 44, className = '' }) {
  return <img className={`site-sticker ${className}`} src={`/media/stickers/${name}.webp`} alt="" width={size} height={size} />;
}
