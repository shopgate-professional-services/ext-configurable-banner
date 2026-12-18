import { hex2bin } from '@shopgate/pwa-common/helpers/data';
import { PAGE_PATTERN } from '@shopgate/pwa-common/constants/RoutePaths';
import { BANNER_POSITION_TOP } from '../../constants';

/**
 * Selects the configured banners for a position on a route.
 * @param {Array|null} banners All configured banners.
 * @param {string} pattern The pattern of the route the banners render in.
 * @param {Object} params The params of the route.
 * @param {string|null} requestedPosition The position, `top` by default.
 * @returns {Array}
 */
const getBannersForRoute = (banners, pattern, params, requestedPosition) => {
  if (!banners || !banners.length) {
    return [];
  }

  return banners.filter(({ routePattern, ids, position = BANNER_POSITION_TOP }) => {
    if (pattern !== routePattern && routePattern !== '*') {
      return false;
    }

    if ((requestedPosition || BANNER_POSITION_TOP) !== position) {
      return false;
    }

    if (Array.isArray(ids) && ids.length) {
      // do not apply hex2bin for page routes, as their params are not hex-encoded
      const isPageRoute = pattern === PAGE_PATTERN;

      return Object.values(params || {}).some((param) => {
        const value = isPageRoute ? param : hex2bin(param);
        return ids.includes(value);
      });
    }

    return true;
  });
};

export default getBannersForRoute;
