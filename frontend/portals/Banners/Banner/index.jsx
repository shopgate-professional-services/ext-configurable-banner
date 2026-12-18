import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '@shopgate/engage/core';
import { Swiper, Link } from '@shopgate/engage/components';
import { css, makeStyles } from '@shopgate/engage/styles';
import connect from './connector';
import { getBannerBackground, normalizeStyles } from '../helpers';

const textWrapperStyle = {
  padding: '20px 30px 10px',
  letterSpacing: '-0.01em',
};

const useStyles = makeStyles()(theme => ({
  h3: {
    fontSize: 13,
    lineHeight: '16px',
  },
  h2: {
    fontSize: 24,
    lineHeight: '29px',
    marginTop: 0,
  },
  // As tall as the top inset the Banners container takes back from the app bar.
  statusBarSpacer: {
    height: theme.layout?.topBar ? theme.layout.topBar.insetTop : 'var(--safe-area-inset-top, 0px)',
  },
}));

/**
 * @param {Object} wrapperStyles wrapperStyles
 * @param {Object} contentConfig contentConfig
 * @param {string} link link
 * @param {Object} classes The classes of the banner styles
 * @param {boolean} belowStatusBar Whether the banner reaches into the status bar area
 * @returns {JSX.Element}
 */
const buildSlideContent = (wrapperStyles, contentConfig, link, classes, belowStatusBar = false) => {
  const styles = normalizeStyles(wrapperStyles);
  let content = null;
  const {
    imageOnlyUrl,
    imageWrappedUrl,
    h3,
    h2,
    textColor,
    cssBackground,
    altText,
  } = contentConfig;

  if (imageOnlyUrl) {
    content = (<img src={imageOnlyUrl} className={css(styles)} alt={altText || ''} />);
  } else if (imageWrappedUrl) {
    content = (
      <div className={css(
        styles,
        { ...cssBackground ? { backgroundColor: cssBackground } : {} }
      )}
      >
        {imageWrappedUrl && (<img src={imageWrappedUrl} alt={altText || ''} />)}
      </div>
    );
  } else if (h3 || h2) {
    content = (
      <div
        className={css(
          {
            ...textWrapperStyle,
            background: cssBackground,
            color: textColor,
          },
          styles
        )}
      >
        {/* The headlines may contain markup that the merchant configured. */}
        {/* eslint-disable-next-line react/no-danger */}
        {h2 && (<h2 className={classes.h2} dangerouslySetInnerHTML={{ __html: h2 }} />)}
        {/* eslint-disable-next-line react/no-danger */}
        {h3 && (<h3 className={classes.h3} dangerouslySetInnerHTML={{ __html: h3 }} />)}
      </div>
    );
  }

  if (!content) {
    return null;
  }

  if (link) {
    content = (
      <Link href={link} aria-label={altText} tabIndex={0}>
        {content}
      </Link>
    );
  }

  if (!belowStatusBar) {
    return content;
  }

  // The spacer sits above the content, so the layout of the banner itself stays untouched. The
  // color reaches every screen edge, while the content keeps clear of the side insets.
  return (
    <div
      className={css({
        background: getBannerBackground({
          content: contentConfig,
          wrapperStyles,
        }),
        paddingLeft: 'var(--safe-area-inset-left, 0px)',
        paddingRight: 'var(--safe-area-inset-right, 0px)',
      })}
    >
      <div className={classes.statusBarSpacer} data-configurable-banner-status-bar-spacer />
      {content}
    </div>
  );
};

/**
 * Banner component
 * @return {JSX.Element}
 */
const Banner = ({
  content: contentConfig,
  wrapperStyles,
  link,
  slides,
  sliderSettings,
  productSliderIds,
  fetchProductsById,
  belowStatusBar,
}) => {
  const { ProductSlider } = useTheme();
  const { classes } = useStyles();

  useEffect(() => {
    if (!(productSliderIds && productSliderIds.length)) {
      return;
    }

    fetchProductsById(productSliderIds);
  }, [fetchProductsById, productSliderIds]);

  // Show ProductSlider as Banner
  if (productSliderIds && productSliderIds.length) {
    return (
      <ProductSlider
        className={css(normalizeStyles(wrapperStyles))}
        productIds={productSliderIds}
      />
    );
  }
  // Show slider as banner
  if (slides && slides.length) {
    return (
      <Swiper
        {...sliderSettings}
      >
        {slides.map((slide, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <Swiper.Item key={index}>
            {buildSlideContent(slide.wrapperStyles, slide.content, slide.link, classes)}
          </Swiper.Item>
        ))}
      </Swiper>
    );
  }

  // Show banner as simple box
  return buildSlideContent(wrapperStyles, contentConfig, link, classes, belowStatusBar);
};

Banner.propTypes = {
  fetchProductsById: PropTypes.func.isRequired,
  belowStatusBar: PropTypes.bool,
  content: PropTypes.shape(),
  link: PropTypes.string,
  productSliderIds: PropTypes.arrayOf(PropTypes.string),
  sliderSettings: PropTypes.shape(),
  slides: PropTypes.arrayOf(PropTypes.shape()),
  wrapperStyles: PropTypes.shape(),
};

Banner.defaultProps = {
  belowStatusBar: false,
  content: {},
  link: null,
  productSliderIds: null,
  wrapperStyles: {},
  slides: null,
  sliderSettings: null,
};

export default connect(Banner);
