import { connect } from 'react-redux';
import { getConfig } from '../../config/selectors';

/**
 * @param {Object} state state
 * @returns {Object}
 */
const mapStateToProps = state => ({
  config: getConfig(state),
});

export default connect(mapStateToProps);
