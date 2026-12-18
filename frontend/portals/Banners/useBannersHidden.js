import {
  useContext, useEffect, useReducer, useRef,
} from 'react';
import { useRoute } from '@shopgate/engage/core';
import { ViewContext } from '@shopgate/engage/components';
import { useViewScroll } from '@shopgate/engage/core/hooks';

/**
 * Reads the space above the page content that shows empty when the banners and the search bar
 * are hidden at the top of the page. A floating header lies over the content, so there is none.
 * @param {number} height The height the banners free when they hide.
 * @returns {number}
 */
const getReservedSpace = (height) => {
  const header = document.getElementById('AppHeader');
  if (header && header.hasAttribute('data-overlay')) {
    return 0;
  }

  const { style } = document.documentElement;
  return height + (parseFloat(style.getPropertyValue('--sg-search-bar-height')) || 0);
};

/**
 * Tells whether the topmost banners with hideOnScroll are hidden. They hide past the scroll offset
 * of the theme, like the search bar. Banners that are taller than the offset stay until their
 * space is scrolled out of view, otherwise it would show empty below the header.
 * @param {boolean} enabled Whether the banners hide on scroll.
 * @param {number} height The height the banners free when they hide.
 * @returns {boolean}
 */
const useBannersHidden = (enabled, height) => {
  const { scrolled } = useViewScroll({ enabled });
  const { contentRef } = useContext(ViewContext);
  const content = contentRef && contentRef.current;
  const { state } = useRoute() || {};
  const [, rerender] = useReducer(count => count + 1, 0);
  // Starts with the position the view is about to restore, the same as useViewScroll.
  const scrollTop = useRef((state && state.scrollTop) || 0);

  // Evaluated while rendering, so a new height and the visibility it leads to apply together.
  const pastReservedSpace = scrollTop.current > getReservedSpace(height);
  const latest = useRef({});
  latest.current = {
    height,
    pastReservedSpace,
  };

  useEffect(() => {
    if (!enabled || !content) {
      return undefined;
    }

    /** Renders again only when the banners' space enters or leaves the visible area. */
    const handleScroll = () => {
      scrollTop.current = content === window ? window.scrollY : content.scrollTop;
      const { height: latestHeight, pastReservedSpace: latestPast } = latest.current;
      if ((scrollTop.current > getReservedSpace(latestHeight)) !== latestPast) {
        rerender();
      }
    };

    // Banners can arrive while the page is scrolled. At the top, the view may still restore its
    // position, which triggers a scroll event.
    if ((content === window ? window.scrollY : content.scrollTop) > 0) {
      handleScroll();
    }

    content.addEventListener('scroll', handleScroll, { passive: true });
    return () => content.removeEventListener('scroll', handleScroll);
  }, [content, enabled]);

  return enabled && scrolled && pastReservedSpace;
};

export default useBannersHidden;
