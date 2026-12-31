import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';

export default function Navbar({ data }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('accueil');

  useEffect(() => {
    let ticking = false;

    const updateOnScroll = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled((prev) => {
        const next = y > 50;
        return prev === next ? prev : next;
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateOnScroll();

    const ids = data.links.map((l) => l.href.replace('#', ''));
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-32% 0px -58% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [data.links]);

  return (
    <nav id="navbar" className={scrolled ? 'scrolled' : ''}>
      <a
        data-href="#accueil"
        role="link"
        tabIndex={0}
        className="nav-logo nav-logo-link"
        data-tooltip="Retour à l'accueil"
      >
        {data.logo}
      </a>

      <button
        id="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="nav-links"
        aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        data-tooltip={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        onClick={() => setMenuOpen((o) => !o)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <ul id="nav-links" className="nav-desktop">
        {data.links.map((link) => {
          const id = link.href.replace('#', '');
          const isActive = activeId === id;
          return (
            <li key={link.href}>
              <a
                data-href={link.href}
                role="link"
                tabIndex={0}
                data-tooltip={link.title}
                className={isActive ? 'active' : ''}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="nav-link-label">{link.label}</span>
              </a>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {menuOpen && (
          <motion.ul
            className="nav-mobile active"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {data.links.map((link) => {
              const id = link.href.replace('#', '');
              const isActive = activeId === id;
              return (
                <li key={link.href}>
                  <a
                    data-href={link.href}
                    role="link"
                    tabIndex={0}
                    className={isActive ? 'active' : ''}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </nav>
  );
}
