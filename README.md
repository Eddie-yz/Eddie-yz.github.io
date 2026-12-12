# Yizhe Zhao 的个人技术博客

文章在 `site/posts/`。每篇文章一个文件夹，入口为 `index.qmd`，正文使用 Markdown。可复制 `site/posts/curvature/` 开始一篇新文章，更新标题、描述、日期和正文。图片放在文章旁边，用 `![图注](文件名.png)` 引用。

## 本地预览

在 macOS 上双击 `preview.command`。也可以安装 Quarto CLI 1.8.27，在仓库根目录运行 `quarto preview site`。保存文章后浏览器会刷新。用 Ctrl+C 停止。生成的网页在 `site/_site/`，无需提交。

## 发布

首次发布前，在 GitHub 仓库的 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。之后将文章提交并推送到 master 分支，Publish Quarto blog 工作流会自动构建并部署。现有的旧主页保留在仓库根目录，新工作流只发布 site 的构建结果。

## 统计

在 GA4 的管理页面为 https://eddie-yz.github.io 创建网站数据流。将 G- 开头的衡量 ID 保存到仓库 Settings → Secrets and variables → Actions → Variables，变量名为 GA4_MEASUREMENT_ID。然后在 Actions 里重新运行发布流程。留空时博客仍可发布。本地预览默认不加载统计脚本。

发布后在 GA4 实时报告中检查 page_view 和 demo_interaction。后者在同一次打开文章期间，每张示例图首次收到滑块输入时触发。要按演示名称分析，请在 GA4 管理 → 自定义定义中添加事件范围的维度，事件参数填 demo_name。文章浏览量和趋势可在“网页和屏幕”报告中按网页路径和日期查看。
