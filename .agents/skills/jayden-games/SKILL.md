---
name: jayden-games
description: 在 Jayden 游戏中心开发、升级、测试或发布网页游戏。处理玩法、参考项目、移动端适配、版本号与发布验证。
---

在仓库根目录阅读 AGENTS.md 和目标游戏的 CHANGELOG.md，检查 git status 和其他人的改动。下列命令中的脚本路径为 .agents/skills/jayden-games/arcade.py。

1. 先写出一轮的操作、奖励、失败条件和重新开始方式。升级时以具体玩家问题为目标。若需要参考，在 GitHub 搜索，例如 gh search repos 'turn based strategy' --sort stars --limit 5。核实 README、许可证、素材授权和移动端限制，注明借鉴的机制与链接。独立设计画面和关卡，不执行陌生仓库脚本。
2. 新游戏用独立目录，入口 index.html，封面 cover.png，CHANGELOG.md 从 ## v1.0.0 开始。复制首页已有卡片的结构并替换路径、标题、说明和版本。存档键按游戏隔离。升级保留旧链接和进度，先验证旧存档。
3. 美术先确定视觉焦点与配色。在手机竖屏、平板和桌面上检查按钮、动画和提示。涉及电脑对手时，让低难度保留可学习的机会，用可复现的局面校验胜负、资源和每回合合法动作。
4. 运行 python3 .agents/skills/jayden-games/arcade.py check --browser。为改动的核心机制补专项测试，修复问题后重跑。通用检查无法判断手感或难度。升级用 bump 游戏目录 minor "变化说明" 预览，确认范围后追加 --write，重跑检查。英语城堡沿用 5.8 的旧格式，单独处理版本迁移。
5. 按用户要求发布时，检查 git diff 和 git diff --check，只提交本次文件，按 AGENTS.md 分游戏提交和打标签。使用 git push --atomic origin main refs/tags/游戏目录/v版本号。核对 gh api repos/ruanmeifang2016/jayden/pages/builds/latest 的 commit 和 status，完成后运行 check --live，交付游戏和游戏中心链接。只要求方案、试验或本地改动时不要推送。
