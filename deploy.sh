#!/usr/bin/env bash
# 一键提交并推送到 GitHub，触发 GitHub Pages 自动部署。
# 用法：在本目录执行 ./deploy.sh
set -euo pipefail

cd "$(dirname "$0")"

git add -A

if git diff --cached --quiet; then
  echo "没有需要提交的改动，跳过 commit。"
else
  git commit -m "update: $(date +%Y-%m-%d\ %H:%M)"
fi

git push origin main

echo "已推送。GitHub Pages 通常约 1 分钟内完成重新部署："
echo "https://mccree370-svg.github.io/photo-portfolio/"
