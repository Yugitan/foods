export default {
  mini: {},
  h5: {
    webpackChain(chain) {
      chain.optimization.minimize(true);
    }
  }
};
