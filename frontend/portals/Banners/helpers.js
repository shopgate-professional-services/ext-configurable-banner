/**
 * Returns the background color a banner gives itself. Text banners let `wrapperStyles` win over
 * `cssBackground`, wrapped images the other way round, like the banner component renders them.
 * @param {Object} banner The banner configuration.
 * @param {Object} [banner.content] The content of the banner.
 * @param {Object} [banner.wrapperStyles] The styles of the banner wrapper.
 * @returns {string|null}
 */
export const getBannerBackground = ({ content = {}, wrapperStyles = {} } = {}) => {
  const { background, backgroundColor } = wrapperStyles || {};
  const ownBackground = background || backgroundColor || null;
  const { cssBackground } = content || {};

  if (content && content.imageWrappedUrl) {
    return cssBackground || ownBackground;
  }

  return ownBackground || cssBackground || null;
};

/**
 * Checks whether a CSS background is a plain color. Images and gradients would be cropped
 * differently in the status bar area and in the banner.
 * @param {string|null} background The CSS background value.
 * @returns {boolean}
 */
export const isPlainColor = background => !!background
  && !/(url|gradient|image-set|image)\(/i.test(background);

/**
 * Checks whether a banner has a background color of its own and no background image anywhere.
 * The banner may set its background in `cssBackground` and in `wrapperStyles`; when one of them
 * shows an image, the banner shows an image as well.
 * @param {Object} banner The banner configuration.
 * @param {Object} [banner.content] The content of the banner.
 * @param {Object} [banner.wrapperStyles] The styles of the banner wrapper.
 * @returns {boolean}
 */
export const hasPlainBackgroundColor = ({ content = {}, wrapperStyles = {} } = {}) => {
  const { background, backgroundColor, backgroundImage } = wrapperStyles || {};
  const { cssBackground } = content || {};

  if (backgroundImage && backgroundImage !== 'none') {
    return false;
  }

  const backgrounds = [cssBackground, background, backgroundColor].filter(Boolean);
  return backgrounds.length > 0 && backgrounds.every(isPlainColor);
};

/**
 * Turns numbers without a unit that are configured as text into real numbers, e.g.
 * `"margin": "10"`. The styles of engage only add `px` to numbers and the browser ignores
 * lengths without a unit.
 * @param {Object|Array|string|number|null} styles The styles of the banner wrapper.
 * @returns {Object|Array|string|number|null}
 */
export const normalizeStyles = (styles) => {
  if (typeof styles === 'string') {
    return /^\s*-?(\d+\.?\d*|\.\d+)\s*$/.test(styles) ? Number(styles) : styles;
  }

  // Lists hold fallback values, which emotion only recognizes as text.
  if (Array.isArray(styles) || !styles || typeof styles !== 'object') {
    return styles;
  }

  return Object.fromEntries(Object.entries(styles).map(([key, value]) => (
    // Text content and custom properties are no lengths.
    [key, key === 'content' || key.startsWith('--') ? value : normalizeStyles(value)]
  )));
};
