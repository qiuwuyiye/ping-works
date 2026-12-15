# abracadabra.wang

个人作品门户。`website/` 存放首页和公开试读，`projects.json` 登记各独立项目。可以用 EdgeOne / GitHub Pages 部署一个静态预览，也可以用 `infrastructure/` 自托管主域名和两个子域名。

## 本地预览

在本目录使用 Node.js 20+ 和 Python 3，无需安装前端依赖。日常使用 `node website/build.mjs --local`，再把静态服务器指向 `website/.local`，两张卡片会直达本机完整项目；不会改变发布目录。单独检查公开试读时用：

```sh
node website/build.mjs --preview
python3 -m http.server 8787 --bind 127.0.0.1 --directory website/dist
```

打开 <http://127.0.0.1:8787/>。`--preview` 让有试读页的卡片链接到站内 `/sushi/`、`/paper/`，不依赖公网子域名；不加该选项则链接到清单中的正式 `url`。两种构建均保留原试读地址。修改后重新构建并刷新。可选：另一个终端执行 `(cd website && python3 check.py)`，用 Playwright 和 Chrome 检查预览版的布局和交互。

## 发布到 EdgeOne Pages（独立仓库模式）

按独立仓库架构，在 EdgeOne Pages 中分别导入 3 个仓库并绑定对应域名：

1. **主站门户**：导入 `qiuwuyiye/ping-works` → 绑定 `abracadabra.wang`（`edgeone.json` 构建 `node website/build.mjs` → `./website/dist`，首页卡片直达两个独立子域名）。
2. **苏轼诗词地图**：导入 `qiuwuyiye/su-shi-poetry-map` → 绑定 `sushi.abracadabra.wang`（`edgeone.json` 构建静态产物 `./dist`）。
3. **Paper Diary**：导入 `qiuwuyiye/paper-diary` → 绑定 `paper.abracadabra.wang`（`edgeone.json` 构建静态产物 `./dist`）。

框架均选「其他」，根目录 `./`。若域名未做 ICP 备案，区域选「全球可用区（不含中国大陆）」。

**备选直接上传**：若手动上传主站压缩包，重新打包命令为：

```sh
node website/build.mjs
(cd website/dist && python3 -m zipfile -c ../abracadabra.zip *)
python3 -m zipfile -t website/abracadabra.zip
```

## 域名配置（DNSPod）

1. 注册审核不等于 ICP 备案。未备案时选「全球可用区（不含中国大陆）」，含大陆节点需要先完成备案。平台默认域名的访问有限制，使用控制台预览链接检查构建，不用作长期分享地址。
2. Makers → 域名管理 → 添加 `abracadabra.wang`，按提示验证归属。到 DNSPod 为根域名（主机记录 `@`）添加平台实际分配的 CNAME。若存在同名冲突，先确认原记录用途，不直接覆盖。无需泛解析。
3. 待域名生效，确认免费 HTTPS 证书已签发，访问 `https://abracadabra.wang/`、`/sushi/`、`/paper/` 并分别刷新。检查手机网络访问和 PDF 跳转。

## 新增作品

在工作区创建同级仓库并部署，再往 `projects.json` 添加唯一的 `slug`、同级目录名 `directory`、`title`、`category`、`description`、`cover` 和正式 HTTPS `url`。封面放在 `website/src/` 中，建议 16:9。仅在需要随门户提供试读时设置 `hasPreview: true` 并放入 `website/src/<slug>.html`；纯外链项目不需要页面模板。

## 自托管：主域名 + 独立子域名

在服务器上保持三个独立仓库同级：

```text
ping-works/
paper-diary/
su-shi-poetry-map/
```

准备好 `su-shi-poetry-map/corpus.db`（从 `data-v1` Release 下载或从本地上传）。将 `abracadabra.wang`、`www.abracadabra.wang`、`sushi.abracadabra.wang` 和 `paper.abracadabra.wang` 的 DNS A 记录指向服务器公网 IP，防火墙放行 TCP 80/443。不要同时把同一个域名绑定到 EdgeOne 和此服务器。

```sh
docker compose -f infrastructure/compose.yaml up -d --build
```

Caddy 自动申请并续期 HTTPS 证书：主域提供作品目录（`www` 自动 301 到主域），`sushi` 转发到带只读 76 万首 SQLite 语料库的完整地图，`paper` 以只读单文件挂载提供真实的 `paper-diary/paper-diary.html` 完整界面（不暴露本机 Cursor API）。只更新门户时可运行 `docker compose -f infrastructure/compose.yaml up -d --build caddy`。

[官方快速部署](https://cloud.tencent.com/document/product/1552/119338) · [配置文件](https://cloud.tencent.com/document/product/1552/127389) · [直接上传](https://cloud.tencent.com/document/product/1552/127371) · [自定义域名](https://cloud.tencent.com/document/product/1552/127404)
