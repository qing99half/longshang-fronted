# 垄上田园

农业科技和活动研学双入口官网。使用 Next.js App Router、TypeScript、Three.js 和 WebGL 2。需要 Node.js 22.14+，建议 Node.js 24。

## 启动

```sh
npm ci
npm run build
npm test
npm start
```

默认访问 http://127.0.0.1:3000 。开发页面可用 `npm run dev`，开发服务器只提供页面。完整表单和视频分段测试请使用构建后的 `npm start`。

## 项目结构

| 路径 | 作用 |
| --- | --- |
| app/data.ts | 业务文案、指标表、案例外部来源和相关页面 |
| app/Company.tsx | 公司名称、邮箱与电话，供联系页、页脚和首页结构化数据共用 |
| app/icon.svg、public/wenye.png | 垄上田园标识和文野科技标识 |
| public/longshang-serif.woff2 | 标题使用的 Noto Serif SC 700 中文子集，授权见同目录 NotoSerifSC-OFL.txt |
| app/Rice.ts | 实时生成稻穗近景、田垄远景，控制风动和稻田颜色 |
| app/Botany.ts、app/renderer.ts | 采集终端拆解、滚动和拖动交互、动态画质、减少动效 |
| app/Experience.tsx | 两条六幕讲解、行程打印、断线演示与咨询 |
| app/robots.ts、app/sitemap.ts | 构建时生成的抓取规则和站点地图 |
| server.mjs | 静态产物服务、分段视频和咨询接口 |
| public/film.mp4 | 项目已有《两次巡田之间》的网页播放版，点击后播放 |

稻田的天空、晨光、远山和植株由 WebGL 实时绘制，不使用背景照片和人物模型。农业科技页可拖动旋转设备，双击重置角度，切换整机、半展开和全展开。活动研学页可切换四季与雨天行程。演示模式下用左右方向键翻页，Esc 退出。无 WebGL 时保留文案、链接、课程和数据演示。

终端拆解为结构示意，田间读数、季节和课程安排为示例。活动场次按照项目组汇总，姜畲签约引自[红网](https://hn.rednet.cn/content/646043/63/16331593.html)。

## 部署与咨询

- 生产构建前设置 `NEXT_PUBLIC_SITE_URL` 为站点的完整 HTTPS 根地址，不带子路径。例如在 PowerShell 中执行 `$env:NEXT_PUBLIC_SITE_URL='https://你的正式域名'`，随后重新构建。未配置时使用 localhost 预览并禁止搜索收录。站点部署到独立域名根路径。提交代码不会自动部署。
- 使用 `npm start` 时可以设置 `PORT` 和 `HOST`。建议通过 HTTPS 反向代理转发，保留 Host。使用持久化、非公开的 `DATA_DIR` 保存咨询记录，默认文件为 `private-data/inquiries.ndjson`，不进入 Git。请限制文件访问并按需清理。没有邮件转发或外部 CRM。静态托管只上传 out 会缺少 /api/contact，须接入同等服务。
- 正式上线前核实网站主体、对外资料授权和联系接收人。预览中无需真实个人信息。测试使用临时目录。
- 现场验收包括中档安卓、iOS、微信、触控拖动、浏览器打印和减少动效。上线后核对 canonical、robots、站点地图、搜索表现及 AI 引用，分别跟踪活动与科技线索。收录与引用取决于各平台。

## 回归检查

`npm run check` 检查 TypeScript。`npm test` 先启动独立服务，在构建产物上检查 16 个页面、搜索元数据、站内链接、脚本、视频分段和两种表单提交。可通过 TEST_PORT 覆盖测试端口。
