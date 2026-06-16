
  # 主要页面设计生成

  This is a code bundle for 主要页面设计生成. The original project is available at https://www.figma.com/design/ACNge1IG0Yam7R01k3Ivkd/%E4%B8%BB%E8%A6%81%E9%A1%B5%E9%9D%A2%E8%AE%BE%E8%AE%A1%E7%94%9F%E6%88%90.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

## WeChat Mini Program

The Taro mini program lives in [`taro/`](taro/). The React prototype in `src/app/` is unchanged for parity comparison.

```bash
# Install root + taro dependencies
npm i
cd taro && npm i && cd ..

# Dev watch (WeChat DevTools: open taro/dist, appid wx6c9cf05a33c467c4)
npm run dev:weapp

# Production build
npm run build:weapp
```

Build output: `taro/dist/`
  