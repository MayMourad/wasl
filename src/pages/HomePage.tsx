import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Photo } from '../components/Photo';
import { OriginBadge, SourceRefs } from '../components/ui';
import { dataset } from '../data';
import { PHOTOS } from '../data/imagery';
import { useT, type TKey } from '../localisation/i18n';
import { useAppState } from '../services/AppState';
import { Reveal } from '../motion/Reveal';
import { MajlisRoom } from '../modules/majlis/MajlisRoom';
import { Loom } from '../modules/majlis/Loom';
import type { Role } from '../types';

type ModKey = 'discover' | 'connect' | 'labs' | 'hubs' | 'insights';
const ROOMS: { to: string; key: ModKey; role: Role | null }[] = [
  { to: '/discover', key: 'discover', role: 'student' },
  { to: '/connect', key: 'connect', role: null },
  { to: '/labs', key: 'labs', role: null },
  { to: '/hubs', key: 'hubs', role: null },
  { to: '/insights', key: 'insights', role: 'decision-maker' },
];

export function HomePage() {
  const { t, lang } = useT();
  const { dispatch } = useAppState();

  return (
    <>
      <MajlisRoom />
      <Loom />

      <section className="figures" aria-labelledby="figures-title">
        <div className="figures-grid">
          <div className="figures-intro">
            <h2 id="figures-title">{t('figures.title')}</h2>
            <p>{t('home.problemBody')}</p>
            <p className="small muted">{t('home.figuresNote')}</p>
            <Photo photo={PHOTOS.dunes} sizes="(min-width: 1000px) 34vw, 92vw" />
          </div>
          <dl className="ledger">
            {dataset.figures.map((f, i) => (
              <Reveal key={f.id} i={i} className="ledger-row">
                <dt>{lang === 'ar' ? f.labelAr : f.labelEn}</dt>
                <dd className="n">{f.display}</dd>
                <dd className="ev">
                  <OriginBadge origin={f.origin} />
                  <SourceRefs ids={f.sourceIds} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <p className="figures-honesty">{t('home.honesty')}</p>
      </section>

      <section className="rooms" aria-labelledby="rooms-title">
        <div className="rooms-head">
          <h2 id="rooms-title">{t('rooms.title')}</h2>
          <p>{t('rooms.lede')}</p>
        </div>
        <ul className="rooms-list list-plain">
          {ROOMS.map((r, i) => (
            <Reveal as="li" key={r.key} i={i} className="room">
              <Link to={r.to} onClick={() => r.role && dispatch({ type: 'role', role: r.role })}>
                <span className="room-name">{t(`nav.${r.key}` as TKey)}</span>
                <span className="room-desc">{t(`home.mod.${r.key}` as TKey)}</span>
                <ArrowRight size={22} className="room-go flip-rtl" aria-hidden="true" />
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="credits" aria-labelledby="team">
        <div className="credits-grid">
          <h2 id="team">{t('footer.developed')}</h2>
          <ul className="names list-plain" lang="en">
            <li>May Ahmed Mourad</li>
            <li>Shamsa Faris Al Mazrouei</li>
            <li>Fatima Mohamed Al Mazrouei</li>
          </ul>
          <div className="credits-meta">
            <img className="school-emblem" src="/brand/adnoc-schools-emblem.svg" width={72} height={72} alt={t('footer.schoolLogo')} loading="lazy" />
            <p>
              <span className="muted">{t('footer.teacherLabel')}</span>
              <br />
              <strong>{t('footer.teacher')}</strong>
            </p>
            <p>
              <strong>{t('footer.school')}</strong>
              <br />
              <span className="muted">{t('footer.event')}</span>
            </p>
            <Link to="/about" className="link-arrow">
              {t('home.aboutCta')} <ArrowRight size={18} className="flip-rtl" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
