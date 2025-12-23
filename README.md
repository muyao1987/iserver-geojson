# iserver-geojson

超图iserver服务返回的json转为geojson工具类

## 运行命令

### 首次运行前安装依赖

`npm install` 或 `cnpm install`

### 打包编译项目

运行`npm run build`来构建项目。

## 使用示例

### 安装及引入

安装包

```hash
npm install iserver-geojson -save
```

引入包

```js
import * as iserverGeojson from 'iserver-geojson'
//或者
//import { toGeoJSON } from 'iserver-geojson'
```

### 转 GeoJSON 示例：

```js 
let geojson = iserverGeojson.toGeoJSON(features)


```

 