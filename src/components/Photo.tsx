import type { Photo as PhotoData } from '../data/imagery';
import { useT } from '../localisation/i18n';

/** Licensed regional photograph with a visible, linked credit line. */
export function Photo({ photo, sizes = '100vw', className = '', eager = false, credit = true }: { photo: PhotoData; sizes?: string; className?: string; eager?: boolean; credit?: boolean }) {
  const { lang } = useT();
  const title = lang === 'ar' ? photo.titleAr : photo.titleEn;
  return (
    <figure className={`photo ${className}`}>
      <div className="photo-frame">
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes={sizes}
          width={photo.width}
          height={photo.height}
          alt={title}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
      {credit && (
        <figcaption className="photo-credit">
          <span>{title}</span>
          <span className="mono">
            {photo.author} ·{' '}
            <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
              {photo.licence}
            </a>
          </span>
        </figcaption>
      )}
    </figure>
  );
}
