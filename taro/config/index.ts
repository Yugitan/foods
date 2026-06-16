import path from 'path';

const config = {
  projectName: 'calorie-tracker',
  date: '2026-5-29',
  designWidth: 750,
  deviceRatio: {
    640: 2.34 / 2,
    750: 1,
    828: 1.81 / 2
  },
  sourceRoot: 'src',
  outputRoot: 'dist',
  plugins: ['@tarojs/plugin-framework-react'],
  defineConstants: {},
  copy: {
    patterns: [{ from: 'src/assets/', to: 'dist/assets/' }],
    options: {}
  },
  framework: 'react',
  compiler: 'webpack5',
  cache: {
    enable: false
  },
  mini: {
    compile: {
      include: [(modulePath: string) => /date-fns/.test(modulePath)]
    },
    webpackChain(chain) {
      // date-fns v3 使用 .mjs，默认 babel 规则不匹配，导致 ?. / ?? 未转译
      chain.module
        .rule('dateFnsMjs')
        .test(/\.mjs$/)
        .include.add(/date-fns/)
        .end()
        .type('javascript/auto')
        .use('babel-loader')
        .loader('babel-loader')
        .options({
          presets: [['taro', { framework: 'react', ts: true }]]
        });
    },
    addChunkPages(pages) {
      const tabPages = ['pages/home/index', 'pages/records/index', 'pages/profile/index'];
      tabPages.forEach((page) => {
        pages.set(page, ['taro', 'vendors', 'common']);
      });
    },
    postcss: {
      pxtransform: {
        enable: true,
        config: {}
      },
      url: {
        enable: true,
        config: {
          limit: 10240
        }
      },
      cssModules: {
        enable: false
      }
    }
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    postcss: {
      autoprefixer: {
        enable: true
      },
      cssModules: {
        enable: false
      }
    }
  },
  alias: {
    '@': path.resolve(__dirname, '..', 'src'),
    '@/cloud': path.resolve(__dirname, '..', 'src/cloud')
  }
};

import devConfig from './dev';
import prodConfig from './prod';

export default function (merge) {
  if (process.env.NODE_ENV === 'development') {
    return merge({}, config, devConfig);
  }
  return merge({}, config, prodConfig);
}
