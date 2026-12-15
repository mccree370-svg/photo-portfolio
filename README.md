# photo-portfolio

极简个人导航页（单文件静态站），发布到 GitHub Pages。

- 线上地址：https://mccree370-svg.github.io/photo-portfolio/
- 仓库：https://github.com/mccree370-svg/photo-portfolio
- 首版版本：v0.1.0（2026-12-15）

## 特点

- 单个 `index.html`，零外部依赖、无框架、无外链字体/图片，离线可直接打开。
- 手机优先响应式，浅色 / 深色自动适配，低饱和灰绿 + 暖米灰的克制杂志风。
- 不编造任何邮箱、姓名、作品图；首版仅放真实可点链接。

## 本地预览

```bash
cd photo-portfolio
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

或直接双击 `index.html` 用浏览器打开。

## 如何修改

全部内容都在 `index.html` 里。

### 改名字 / 简介 / 地区

搜索并修改：

- `<h1>mccree370-svg</h1>`：主标题（展示名）
- `<p class="tagline">...</p>`：一句话简介
- `<span class="loc">...`：地区标签

### 新增一个链接

在 `<nav class="links">` 内复制一个 `<a class="link">...</a>` 块，改 `href`、序号、标题和描述即可：

```html
<a class="link" href="https://example.com" target="_blank" rel="noopener noreferrer">
  <span class="idx">03</span>
  <span class="link-body">
    <span class="link-title">链接标题</span>
    <span class="link-desc">一句话说明</span>
  </span>
  <span class="arrow" aria-hidden="true">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>
  </span>
</a>
```

### 换头像

当前头像为 CSS 字母块。若要换成照片：把图片命名为 `avatar.jpg` 放到本目录，把 `.avatar` 那个 `div` 替换为：

```html
<img class="avatar" src="avatar.jpg" alt="头像" style="object-fit:cover;" />
```

## 发布与更新

首次发布已由助理完成（建公开仓库、推送、开启 Pages，分支 `main`，根目录 `/`）。

之后每次改完，在本目录执行：

```bash
./deploy.sh
```

脚本会提交并推送到 `main`，GitHub Pages 通常在 1 分钟内自动重新部署。也可手动执行：

```bash
git add -A
git commit -m "update: 描述本次改动"
git push origin main
```

## 自定义域名（可选，后置）

当前使用免费的 `github.io` 子路径。若要绑定 `h.lpz.best` 的某个子域（如 `me.h.lpz.best`）：

1. 在阿里云 DNS 控制台为该子域添加 `CNAME` 记录，指向 `mccree370-svg.github.io`。
2. 仓库 Settings → Pages → Custom domain 填入该域名并保存，勾选 Enforce HTTPS（GitHub 自动签发证书）。
3. 等待 DNS 生效与证书签发（通常数分钟到数小时）。

> 绑定域名会改动你的域名解析与服务器相关配置，需你本人在阿里云控制台确认，助理不会擅自修改生产环境。

## 安全说明

- 本仓库不含任何 GitHub Token 或密码；推送凭证由本机 `gh` 登录态（`~/.config/gh/hosts.yml`，权限 600）管理。
- `deploy.sh` 只做 `git add/commit/push`，不读取或打印凭证。
