import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

function sanitizeAnchors(root = document) {
  const anchors = root.querySelectorAll('a[href]');
  anchors.forEach((a) => {
    const href = a.getAttribute('href');
    if (href !== null) {
      a.setAttribute('data-href', href);
      a.removeAttribute('href');
      if (!a.hasAttribute('role')) a.setAttribute('role', 'link');
      if (!a.hasAttribute('tabindex')) a.setAttribute('tabindex', '0');
    }
  });
}

function triggerLinkAction(anchor) {
  const url = anchor.getAttribute('data-href');
  if (!url || url === '#') return;

  if (url.startsWith('#')) {
    const id = url.slice(1);
    if (id === 'accueil') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', url);
    }
    return;
  }

  if (anchor.hasAttribute('download')) {
    const temp = document.createElement('a');
    temp.href = url;
    temp.download = anchor.getAttribute('download') || '';
    temp.style.display = 'none';
    document.body.appendChild(temp);
    temp.click();
    document.body.removeChild(temp);
    return;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
}

export default function CustomTooltip() {
  const [tooltip, setTooltip] = useState(null);
  const activeElRef = useRef(null);

  useEffect(() => {
    sanitizeAnchors(document);

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            if (node.matches('a[href]')) {
              const href = node.getAttribute('href');
              if (href !== null) {
                node.setAttribute('data-href', href);
                node.removeAttribute('href');
                if (!node.hasAttribute('role')) node.setAttribute('role', 'link');
                if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '0');
              }
            }
            sanitizeAnchors(node);
          }
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const showForElement = (el) => {
      const text = el.getAttribute('data-tooltip');
      if (!text) return;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const margin = 12;
      const estimatedHalfWidth = Math.min(160, Math.max(48, text.length * 4.2));
      const rawX = rect.left + rect.width / 2;
      const clampedX = Math.max(
        margin + estimatedHalfWidth,
        Math.min(window.innerWidth - margin - estimatedHalfWidth, rawX)
      );

      const placeBelow = rect.top < 54;
      const y = placeBelow ? rect.bottom + 10 : rect.top - 10;

      activeElRef.current = el;
      setTooltip({
        text,
        x: clampedX,
        y,
        placement: placeBelow ? 'bottom' : 'top',
      });
    };

    const hide = () => {
      activeElRef.current = null;
      setTooltip(null);
    };

    const resolveTarget = (node) => {
      if (!(node instanceof Element)) return null;
      const candidate = node.closest('[data-tooltip], [title]');
      if (!candidate) return null;

      if (candidate.hasAttribute('title')) {
        const nativeTitle = candidate.getAttribute('title');
        if (nativeTitle && !candidate.hasAttribute('data-tooltip')) {
          candidate.setAttribute('data-tooltip', nativeTitle);
        }
        candidate.removeAttribute('title');
      }

      return candidate.getAttribute('data-tooltip') ? candidate : null;
    };

    const onPointerOver = (e) => {
      if (e.pointerType === 'touch') return;
      const target = resolveTarget(e.target);
      if (target) {
        if (target !== activeElRef.current) {
          showForElement(target);
        }
      } else if (activeElRef.current) {
        hide();
      }
    };

    const onPointerOut = (e) => {
      if (!activeElRef.current) return;
      const related = e.relatedTarget instanceof Element ? e.relatedTarget : null;
      if (related && activeElRef.current.contains(related)) return;
      const nextTarget = related ? resolveTarget(related) : null;
      if (nextTarget) {
        showForElement(nextTarget);
      } else {
        hide();
      }
    };

    const onClick = (e) => {
      if (!(e.target instanceof Element)) return;
      const anchor = e.target.closest('a[data-href]');
      if (!anchor) return;
      e.preventDefault();
      triggerLinkAction(anchor);
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && activeElRef.current) {
        hide();
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element) {
        const anchor = e.target.closest('a[data-href]');
        if (anchor) {
          e.preventDefault();
          triggerLinkAction(anchor);
        }
      }
    };

    const onFocusIn = (e) => {
      const target = resolveTarget(e.target);
      if (target) showForElement(target);
    };

    const onFocusOut = () => hide();
    const onScrollOrPress = () => {
      if (activeElRef.current) hide();
    };

    document.addEventListener('pointerover', onPointerOver, true);
    document.addEventListener('pointerout', onPointerOut, true);
    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('focusout', onFocusOut, true);
    document.addEventListener('pointerdown', onScrollOrPress, true);
    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScrollOrPress, { passive: true, capture: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      observer.disconnect();
      document.removeEventListener('pointerover', onPointerOver, true);
      document.removeEventListener('pointerout', onPointerOut, true);
      document.removeEventListener('focusin', onFocusIn, true);
      document.removeEventListener('focusout', onFocusOut, true);
      document.removeEventListener('pointerdown', onScrollOrPress, true);
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScrollOrPress, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {tooltip && (
        <div
          key={`${tooltip.text}-${tooltip.placement}`}
          className={`custom-tooltip-anchor is-${tooltip.placement}`}
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          <motion.div
            role="tooltip"
            className={`custom-tooltip is-${tooltip.placement}`}
            initial={{
              opacity: 0,
              y: tooltip.placement === 'top' ? 4 : -4,
              scale: 0.96,
            }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: tooltip.placement === 'top' ? 3 : -3,
              scale: 0.97,
            }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>{tooltip.text}</span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
