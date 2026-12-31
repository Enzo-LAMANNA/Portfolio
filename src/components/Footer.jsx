import { ArrowUp } from 'lucide-react';
import SocialLinks from './SocialLinks';

export default function Footer({
  data,
  socials,
  onEmailClick,
  instagramUrl,
  topHref = '#accueil',
  showThanks = true,
}) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-left">
          <SocialLinks
            socials={socials}
            className="footer-socials"
            onEmailClick={onEmailClick}
            instagramUrl={instagramUrl}
            compact
          />
        </div>

        <div className="footer-center">
          {showThanks && data.thanks && (
            <>
              <p className="footer-thanks">{data.thanks}</p>
              <span className="footer-divider" aria-hidden="true" />
            </>
          )}
          <p className="footer-copy">{data.copy}</p>
        </div>

        <div className="footer-right">
          <a
            data-href={topHref}
            role="link"
            tabIndex={0}
            className="footer-back-top"
            data-tooltip="Remonter tout en haut"
          >
            <ArrowUp size={16} aria-hidden="true" />
            <span>Revenir au début</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
