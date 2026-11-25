import { Sticker } from './Sticker';
import { MapleMark } from './Brand';

export function OfficialBanner({ className = '', id, title, eyebrow, description, icon, art, children }) {
  const image = `/media/banners/${art}.webp`;
  return (
    <header className={`official-banner ${className}`}>
      <div className="official-banner-copy">
        {eyebrow && <p className="official-banner-eyebrow">{eyebrow}</p>}
        <h1 id={id}>{icon === 'maple' ? <MapleMark size={49} /> : icon && <Sticker name={icon} size={49} />}{title}</h1>
        {description && <p className="official-banner-description">{description}</p>}
        {children}
      </div>
      <figure className="official-banner-art" style={{ '--banner-art': `url("${image}")` }}>
        <img src={image} alt="" width="512" height="512" />
      </figure>
    </header>
  );
}
