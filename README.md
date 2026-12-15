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

准备好 `su-shi-poetry-map/corpus.db`（从 `data-v1` Release 下载或从本地上传）。

### 备案期间：仅 SSH

在服务器 `~/apps/ping-works` 使用 Compose 2.24.4+，两个 `-f` 都必须保留。私有配置使用 `!override` 替换公网端口，仅在回环地址提供 HTTP，不运行域名路由或申请证书。

```sh
docker compose -f infrastructure/compose.yaml -f infrastructure/compose.private.yaml config
docker compose -f infrastructure/compose.yaml -f infrastructure/compose.private.yaml up -d --build
docker compose -f infrastructure/compose.yaml -f infrastructure/compose.private.yaml ps
```

腾讯云内网若不能直连 Docker Hub，可先在空白主机上用 `docker pull mirror.ccs.tencentyun.com/library/<镜像:标签>` 拉取 `python:3.13-slim`、`node:22-alpine`、`caddy:2-alpine`，再用 `docker tag` 为它们设置对应短名，启动时加 `--pull never`。

Mac 先确认 SSH 别名 `abracadabra` 指向自己的服务器并已核验主机密钥。从三个仓库的父目录启动：

```sh
python3 ping-works/infrastructure/tunnel.py --sync-diary
```

访问 [门户](http://127.0.0.1:18787/)、[诗词地图](http://127.0.0.1:18766/) 和 [云端手记](http://127.0.0.1:18765/)。`Ctrl+C` 结束隧道和同步。仅访问、不双写时省略 `--sync-diary`。本机手记仍使用 8765。三端口都要空闲，启动失败时不要重复启动多个实例。Mac 重启后重新运行上述命令。

### 备案通过并确认后才启用公网

以下是公网模式，不能在备案期间单独执行。将 `abracadabra.wang`、`www.abracadabra.wang`、`sushi.abracadabra.wang` 和 `paper.abracadabra.wang` 的 DNS A 记录指向服务器公网 IP，防火墙放行 TCP 80/443。不要同时把同一个域名绑定到 EdgeOne 和此服务器。切换前备份两端论文库；如要继续使用双写，需保留私有论文入口 18765，不能直接切换到下述默认 8765 配置。

```sh
docker compose -f infrastructure/compose.yaml up -d --build
```

Caddy 管理 HTTPS，`www` 跳转到主域。`sushi` 使用只读语料和容器内的 SQLite（需要支持 FTS5 trigram）；底图先由浏览器直连 Esri，失败或超过 3.5 秒由服务器补图。`paper` 默认对公网仅提供静态网页，不代理私有库或 Cursor。

### Paper Diary 单库模式

公网模式的 `paper` 服务仅在宿主机 `127.0.0.1:8765` 发布端口，在 `paper_data` 卷持久化所有记录。所有获准访问的人都能查看、编辑和清空整份库。不要执行 `docker compose down -v`。

仅验证配置用 `docker compose -f infrastructure/compose.yaml config -q`。备案前不要启动公网 Caddy。要单独运行私有库，可在服务器 `ping-works/` 下执行以下命令（备份须另行安全传输到站点目录之外；已有数据时跳过恢复步骤）：

```sh
docker compose -f infrastructure/compose.yaml run --rm -T --no-deps paper python -B library.py --restore - < /path/to/private-backup.json
docker compose -f infrastructure/compose.yaml up -d --no-deps paper
```

通过 SSH 将本机空闲的 `127.0.0.1:8765` 转发到服务器 `127.0.0.1:8765` 后访问同一地址。备案和 HTTPS 就绪后，如需通过 `paper.abracadabra.wang` 使用私有库，可在 `infrastructure/.env` 中设置 `PAPER_ROUTE=paper_private` 和 `PAPER_PASSWORD_HASH`（用 `caddy hash-password` 交互生成并用单引号包住完整哈希），重建 Caddy。此时入口使用共享 HTTP Basic 口令，用户名为 `reader`，不做多用户分库。不要移除访问限制或将口令写入仓库。

[官方快速部署](https://cloud.tencent.com/document/product/1552/119338) · [配置文件](https://cloud.tencent.com/document/product/1552/127389) · [直接上传](https://cloud.tencent.com/document/product/1552/127371) · [自定义域名](https://cloud.tencent.com/document/product/1552/127404)
