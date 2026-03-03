# API社区 · apishequ.online

> 中国开发者的 AI API 中转站评测平台

**免费测速 · 真实评分 · 黑名单预警 · 省钱攻略**

---

## 项目简介

API社区是一个帮助开发者筛选低价靠谱AI API中转站的评测平台，对标「大众点评+知乎」模式，核心功能：

- 🏆 **导航榜**：收录50+家AI API服务商，多维筛选和排序
- ⚡ **测速工具**：纯前端实现，API密钥不经过服务器，一键测试响应延迟
- 💰 **价格对比**：主流模型横向价格对比，内置费用计算器
- 🚨 **黑名单预警**：社区核实的跑路/诈骗平台公告
- 💬 **评论系统**：真实用户评价，标签化，防刷分机制

## 在线访问

🌐 **[apishequ.online](https://apishequ.online)**（备案完成后正式上线）

GitHub Pages临时地址：`https://[username].github.io/[repo-name]/`

## 技术栈

- 纯静态 HTML/CSS/JavaScript（无框架依赖）
- 零后端依赖（前期），数据存储于JS文件
- GitHub Pages 免费托管
- 备案后迁移国内服务器 + Supabase数据库

## 本地运行

直接用浏览器打开 `index.html` 即可，无需安装任何依赖。

## 目录结构

```
├── index.html          # 首页（导航榜）
├── pages/
│   ├── speedtest.html  # API测速工具
│   ├── compare.html    # 价格对比
│   ├── blacklist.html  # 黑名单预警
│   └── vip.html        # 会员页面
├── css/
│   └── main.css        # 主样式
├── js/
│   └── main.js         # 主逻辑
├── data/
│   └── providers.js    # 服务商数据
├── sitemap.xml
└── robots.txt
```

## 贡献数据

欢迎提交 PR 更新服务商数据（`data/providers.js`）或报告错误信息。

## 联系我们

📮 admin@apishequ.online

---

⚠️ 本站所有评价均为用户提供，不代表本站立场。充值有风险，请谨慎决策。
