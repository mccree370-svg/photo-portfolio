# photo-portfolio

个人静态站点合集 + 导航索引，发布到 GitHub Pages。

- 线上入口：https://mccree370-svg.github.io/photo-portfolio/
- 仓库：https://github.com/mccree370-svg/photo-portfolio
- 当前版本：v0.3.0（2026-12-15）

## 目录结构

根目录 `index.html` 是站点索引页（极简日系杂志风，手机自适应、浅/深色自动切换）。各站点按子目录存放，内部均使用相对路径，可直接在 GitHub Pages 子路径下运行。

| 子目录 | 来源 | 说明 |
| --- | --- | --- |
| `film/` | film.lpz.best | 光的收藏柜（Film Cabinet），含 `app.js`、`style.css`、`assets/` 图片；ES module，需经 HTTP 访问 |
| `metro-wc/` | h.lpz.best/metro-wc-preview | 杭州地铁厕所地图 V0.17（单文件，数据内联） |
| `sb22/` | h.lpz.best/sb22 | SB-22 闪光灯速查（单文件，外链 Nikon 官方 PDF） |
| `taihu-ride/` | lpz.best | 环太湖骑行 · 顺时针一圈路书（单文件） |
| `html-preview/` | h.lpz.best 根 | AI HTML 极速预览器（单文件，localStorage 本地保存） |
| `hangzhou-self-drive/` | 本次整理 | 杭州周边自驾路线推荐路书（皖南川藏线 · 莫干山 · 安吉江南天池，单文件 HTML，冬季版） |

> 原始打包文件位于会话工作目录 `_incoming/static-sites-2026-12-15.zip` 与 `_incoming/extracted/`，未纳入本仓库。

## 本地预览

在本目录启动静态服务器（`film/` 使用 ES module，不要直接双击 `index.html`）：

```bash
cd photo-portfolio
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

各子站地址示例：`http://localhost:8000/film/`、`http://localhost:8000/metro-wc/`。

## 如何新增一个站点

1. 把站点文件复制到本仓库下的新子目录，例如 `my-site/`，保持其内部相对结构不变。
2. 编辑根 `index.html`，在「站点 · SITES」的 `<nav class="links">` 内复制一个 `<a class="link">` 块，`href` 指向 `my-site/`，填好序号、标题、描述。
3. 运行 `./deploy.sh` 提交推送，约 1 分钟后 GitHub Pages 自动更新。

## 如何修改根索引页

全部在根 `index.html`：

- 名字 / 简介 / 地区：`<h1>`、`.tagline`、`.loc`
- 站点卡片：「站点 · SITES」分区的 `<nav class="links">`
- 外部链接（GitHub、h.lpz.best）：「更多 · ELSEWHERE」分区

## 发布与更新

首次发布已完成（公开仓库，`main` 分支根目录开启 Pages）。之后每次改动：

```bash
./deploy.sh
```

脚本执行 `git add -A` → 提交 → `git push origin main`，GitHub Pages 自动重新部署。也可手动：

```bash
git add -A
git commit -m "update: 描述本次改动"
git push origin main
```

## 自定义域名（可选，后置）

当前使用免费的 `github.io` 子路径。若要绑定 `h.lpz.best` 的子域（如 `me.h.lpz.best`）：

1. 在阿里云 DNS 控制台为该子域添加 `CNAME` 记录，指向 `mccree370-svg.github.io`。
2. 仓库 Settings → Pages → Custom domain 填入域名并保存，勾选 Enforce HTTPS（GitHub 自动签发证书）。
3. 等待 DNS 生效与证书签发（通常数分钟到数小时）。

> 绑定域名会改动域名解析与服务器相关配置，需本人在阿里云控制台确认；助理不会擅自修改生产环境。

## 安全说明

- 仓库不含任何 GitHub Token 或密码；推送凭证由本机 `gh` 登录态（`~/.config/gh/hosts.yml`，权限 600）管理。
- `deploy.sh` 只做 `git add/commit/push`，不读取或打印凭证。
- 各子站均为用户自有公开静态文件，未包含服务器配置或浏览器私人照片。

## 版本记录

- **v0.3.0**（2026-12-15）：新增 `hangzhou-self-drive/` 杭州周边自驾路线推荐路书（皖南川藏线、莫干山、安吉江南天池三条主推路线 + 小众备选 + 冬季通用清单 + 出发前官方核查 + 资料来源，单文件 HTML、手机优先响应式），根索引「站点」区追加入口卡片。
- **v0.2.0**（2026-12-15）：并入 5 个静态站点（film / metro-wc / sb22 / taihu-ride / html-preview），根页升级为站点索引。
- **v0.1.0**（2026-12-15）：极简个人导航页首版（GitHub + h.lpz.best）。
