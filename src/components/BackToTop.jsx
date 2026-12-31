import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export default function BackToTop() {
  const [scrolledPast, setScrolledPast] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolledPast(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const footer = document.querySelector('footer.site-footer');
    let observer = null;
    if (footer && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          setFooterVisible(entries.some((entry) => entry.isIntersecting));
        },
        { threshold: 0.05 }
      );
      observer.observe(footer);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (observer) observer.disconnect();
    };
  }, []);

  const visible = scrolledPast && !footerVisible;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          id="RevenirenHautContainer"
          initial={{ opacity: 0, y: 20, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.85 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.a
            data-href="#accueil"
            role="link"
            tabIndex={0}
            id="RevenirenHautButton"
            aria-label="Revenir en haut"
            data-tooltip="Revenir en haut"
            whileHover={{ y: -4, scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
          >
            <ArrowUp size={18} strokeWidth={2.4} />
          </motion.a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
