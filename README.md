# Jayden 游戏中心

每款游戏使用独立目录、相对资源路径和独立存档键。在根目录 index.html 的 section 中添加游戏入口。推送到 main 后 GitHub Pages 自动发布。

# English Castle 5.8
解压后双击 english-castle/index.html 离线运行。也可在项目目录运行 `python3 -m http.server 8765 --bind 127.0.0.1`，访问 http://127.0.0.1:8765/ 。Windows 可将 python3 换为 py。
存档保存在同一浏览器、同一地址。切换地址不会同步进度。
点击单词排列句子，再点一次撤回。地图下方可查看错题或重练。战败后重新挑战重置战场，保留各关成绩。
GitHub Pages 可从 main 分支根目录发布。
开发测试使用 Python Playwright 和 /usr/bin/chromium，启动上述服务后运行 python3 test.py。
