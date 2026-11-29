# 无邪人生目标树｜唯一正式源码 V2.0.3

**当前源码基线为 GitHub `main`。PRD 1.3 在既有需求基础上明确现金财富增长为固定战略目标，其七阶段独立计算且不进入普通目标登记簿。** [第 29 次部署记录](https://github.com/19375395549/wuxie-life-atlas/actions/runs/46024775556)

本仓库的 **V2.0.3** 从用户确认已部署的 V2.0.2 源码增量演进。原有目标/痛点卡片的增删查改、Notion 写入、消费预算和工资推演、PWA 图标与 Android 关联文件全部保留，并补充 Notion → 网页刷新逻辑。

- `site/`：**唯一需要部署到 Cloudflare Pages 的目录**；`_worker.js` 是唯一提供 Notion API 和 Access 身份检查的服务端脚本。
- `validate.mjs`：代码与安全配置静态检查，无任何生产 API 写入。
- `.github/workflows/deploy-pages.yml`：推送到 `main` 自动检查并用 Wrangler 上传 `site/` 到**既有的** `wuxie-life-atlas` Pages 项目；Pull Request 仅检查不部署。

## 必须遵守的原则

1. Notion 是唯一业务数据库；网页不另外创建数据库、不删除历史、不迁移既有 Notion 数据源。
2. **不要将 `NOTION_TOKEN`、Cloudflare Access 配置密钥或其他私钥写入仓库。** 旧的 Cloudflare Pages 项目环境变量应继续使用原值，无须更改数据库 ID。
3. GitHub 仓库公开可读，推送权限仅授予所有者及受其授权的集成，不要上传旧版本包。
4. GitHub Actions 部署后仍需登录 Cloudflare Access，人工核对目标预算、卡片增删改和反向同步。部署不会自动在 Notion 修改任何业务数据。
5. 保留 Cloudflare 历史部署记录，以便必要时回滚；生产状态以 Cloudflare 与 GitHub Actions 记录为准。

## 第一步：使用现有 GitHub 仓库

继续使用 `wuxie-life-atlas` 的 `main` 分支，不重新建仓。当前仓库公开可读；如需保护私人需求文档和代码，应由所有者决定是否改为 Private。

仓库根目录采用半扁平化结构：

- `README.md`：项目与部署说明。
- `PRD.md`：唯一正式需求文档；`PRD.docx`：上次导出的 Word 阅读快照。
- `validate.mjs`：运行 `node validate.mjs` 进行静态检查。
- `RELEASE-MANIFEST.json`：原始交付版本记录（不是实时部署状态）。
- `.gitignore`：Git 忽略规则。
- `site/`：唯一部署目录，前端 `site/index.html`、后端 `site/_worker.js` 及其他网站资源。
- `.github/workflows/`：GitHub Actions 固定目录。

只发布 `site/`，不要把根目录的需求文档或验证脚本一起发布。

## 第二步：配置 GitHub Actions 机密

GitHub 仓库 → Settings → Secrets and variables → Actions → New repository secret：

- `CLOUDFLARE_API_TOKEN`：在 Cloudflare 创建有 **Account → Cloudflare Pages → Edit** 权限的 API Token。
- `CLOUDFLARE_ACCOUNT_ID`：你的 Cloudflare 账户 ID。

上面两个值**只能放 GitHub Secrets，不能填入 README 或 `site/`**。GitHub 自动提供 `GITHUB_TOKEN`，不需要自己生成。

## 第三步：沿用既有 Cloudflare 站点配置

保留原 Pages 项目：`wuxie-life-atlas`。它是 Direct Upload 项目，不能原地切换到 Cloudflare 面板自带的 Git 集成，但可以用 GitHub Actions + Wrangler 自动部署到原项目。

**不要改动或泄漏既有 Pages 环境变量**：
`NOTION_TOKEN`, `NOTION_GOALS_SOURCE_ID`, `NOTION_PAINS_SOURCE_ID`, `CF_ACCESS_AUD`, `CF_ACCESS_TEAM_DOMAIN`, `ALLOWED_EMAIL`。

仓库 GitHub Actions → **无邪人生目标树 - 验证与自动部署** → Run workflow → 选择 `main` 和 `preview`。预览通过后手动运行 `production`，main 推送默认自动发布。需要临时暂停推送发布时，将仓库 Actions 变量 `AUTO_DEPLOY_PRODUCTION` 设为 `false`。

## 生产发布前的三项核对

- Cloudflare Pages 的 `wuxie-life-atlas` 原生产地址仍打开、Cloudflare Access 未失效。
- 直接在 Notion 改一个测试目标的名称/预算，重新载入网站，数据更新；随后在 Notion 改回原值。
- 网站卡片编辑、删除逻辑及工资推演仍存在，观察 Notion 数据完整且未意外新增/删除。

## 版本规则

从今以后只维护 `site/` 当前正式版本。每次修改先更新现有 `site/` 源码再提交到 `main`；发布版本使用 Git 标签，如 `v2.0.3`。旧的 V1.x、V2.0、旧 V2.1 分支不放进仓库，也不参与自动部署。不要在未验收时清除 Cloudflare 历史部署。

文档参考：
- https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/
- https://developers.cloudflare.com/pages/functions/advanced-mode/

## 产品需求文档

- [PRD 1.3（Markdown）](PRD.md) 为当前正式需求文档，新增固定现金战略目标与七阶段独立计算规则。
- [PRD 1.2（Word）](PRD.docx) 为上一版阅读快照；尚未同步 1.3，最新规则以 Markdown 为准。

第 00 节记录第 29 次部署的页面布局、星图多级浏览、分类管理和痛点金字塔。
