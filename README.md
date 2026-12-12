# Sunshine 海边小镇 · V1.0 体验版

[进入小镇](https://sunshine-lang.github.io/)　·　[个人主页](https://sunshine-lang.github.io/home.html)

![Sunshine 海边小镇](.github/assets/portfolio-preview.png)

我是 Sunshine。我自己画界面、写代码，把想法做成用得上的 AI 产品。

走进电脑工坊可以查看 Valet 的一次模拟任务记录，去印刷店可以翻阅 Sfumato AI 的图文成品。书屋里有两篇开发手记，西岸码头记录了我的开源贡献。还可以登上灯塔，或找找广场上晒太阳的橘猫。

## 逛小镇

- 用 WASD 或方向键移动，按住 Shift 跑步，空格跳跃。拖动视角，按 V 切换第一、第三人称。
- 走近后按 E 互动。按 M 打开地图，选择目的地可以自动步行。按 H 查看指南。
- 手机上用左侧摇杆走动，在右侧拖动转向。普通主页也能直接浏览作品，无需 WebGL。

## 本地开发与发布

使用 Node.js 22 或更高版本。运行 `npm ci` 安装锁定的依赖，运行 `npm run dev` 打开本地服务。修改 HTML、CSS 或静态资源后重新运行开发命令。

运行 `npm run build` 打包。GitHub Actions 在 main 分支更新时部署 dist。小镇入口为 index.html，普通主页为 home.html。旧版作品集保存在 legacy 中，不参与本次构建。
