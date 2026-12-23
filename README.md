# 酷狗音乐插件 | Music-Plugin-Kugou

**「音乐」播放器的酷狗音乐在线源插件仓库**：与主程序仓库 [`ciaotanjiajun/Music`](https://github.com/ciaotanjiajun/Music) 完全分离，只维护酷狗音乐「`kugou`」这一个在线源，源码位于 `plugins/kugou/plugin.js`。单文件 UTF-8 JavaScript，同一份脚本在 Windows 与 Android 宿主「QuickJS 运行时」上运行，联网统一走宿主 `musicHost.request`，不依赖平台专属二进制。

在线源在这里描述自己 | 有什么能力、数据从哪来、有哪些限制；主程序 README 只讲宿主与插件框架。

> [!IMPORTANT]
> ### 免责与分发来源声明
>
> 1. **零中转服务器**：本仓库只分发 JavaScript 插件脚本，**不设立、不运营、不持有任何用于存储、托管或分发音乐内容、歌词、封面或播放流的服务器**。
> 2. **数据源直连**：插件在运行时由用户端**直接向酷狗音乐公开网页接口**请求曲目信息、封面、歌词与音频流；仅使用用户自有账号 Cookie 可访问的内容，不内置任何密钥或账号，不绕过付费、VIP 或 DRM 限制。登录态只保存在用户本机「宿主数据目录 `<数据根>/plugins/kugou/state.json`」。
> 3. **原包与安全**：插件不对接口返回的内容做二次打包、注入或篡改；Cookie / token 不写入日志。
> 4. **版权与合规**：所有音乐、封面、歌词、商标的版权均归各自权利人所有。用户需自行判断使用场景的合法性，并遵守酷狗音乐的服务条款与版权规范。本仓库与插件均与酷狗音乐官方无任何隶属关系。

## 目录

- [酷狗音乐插件 | Music-Plugin-Kugou](#酷狗音乐插件--music-plugin-kugou)
  - [特性概览](#特性概览)
  - [支持能力](#支持能力)
  - [安装](#安装)
  - [插件协议](#插件协议)
  - [发布与 CI](#发布与-ci)
  - [已知限制](#已知限制)
  - [免责声明](#免责声明)

## 特性概览

- **搜索**：歌曲、歌手、专辑；关键词 / 分页参数兼容宿主 `q` 与 `keyword` 两种入参。未支持的搜索分类明确返回空分页结构，不伪造数据。
- **核心播放链路**：搜索歌曲 → 曲目详情 → 获取播放地址并播放 → 歌词「行级 + 翻译 / 罗马音 + 逐字」。
- **歌词**：优先获取酷狗 KRC 逐字歌词，插件内置纯 JavaScript Base64 / UTF-8 / DEFLATE(zlib) 解码并转换为协议 v1 的 `yrc` / `ytlrc` / `yromalrc`；KRC 任一候选下载 / 解析失败时会继续尝试其余候选与 `fmt=lrc` 行级歌词，`yrc` / `ytlrc` / `yromalrc` 返回空字符串由宿主回退按行线性进度，并在 `message` 中说明降级原因，不伪造时间戳。歌词与取流不再强依赖完整曲目缓存：优先使用 `state.tracks`，缺失时用 `state.trackIndex` 的最小检索信息（`hash + duration`）恢复。
- **歌单与榜单**：热门歌单、推荐歌单、歌单详情与曲目分页；官方榜单列表、榜单详情与曲目。**歌单、收藏、账号用户歌单均为只读或不可用**：不支持新建、编辑、收藏、取消收藏、排序、删除；`like.set` 与歌单写操作返回明确的只读错误，`playlist.user` 返回空列表，不当作已支持。
- **推荐与私人 FM**：推荐歌单；每日推荐使用酷狗移动首页公开推荐歌曲「匿名可用，非个性化」，因此声明 `recommend.public`；`recommend.fm` 为「公开推荐 FM 流」，从酷狗移动首页与热门歌单的公开预览歌曲中合并去重、按轮次轮换，排除最近播放与本地标记不喜欢的曲目，非账号画像个性化推荐。
- **MV**：搜索结果 / 榜单结果中的 MV ID 会映射为曲目 `mvId`；`mv.detail` 返回 MV 元数据与公开视频地址（按码率优先级返回候选 `urls`），不绕过付费或版权限制。
- **评论（只读）**：`comments.get` 读取公开评论列表（支持分页与偏移），不声明 `comment` 能力，不提供发布 / 删除评论；调用 `comments.add` / `comments.delete` 会返回「评论为只读」错误。
- **艺人 / 专辑**：歌手详情与热门歌曲、歌手歌曲分页、专辑详情与曲目。
- **登录（Cookie / 扫码）**：支持粘贴整串 Cookie、`KuGoo=...` 字段值或 `userid=...; token=...`；也支持酷狗公开网页扫码登录 `auth.qr.create` / `auth.qr.poll`。两种方式都经酷狗 `autologin` 校验成功后才写入 `state.json`；登出清理本地 Cookie / token；日志不写凭证。手机号 / 短信登录需要额外加密与风控校验，暂不支持，调用时返回明确提示。
- **状态体积保护**：宿主 `state.json` 超过 2 MB 会静默不保存，插件在保存前主动裁剪完整曲目缓存（`tracks` 上限 400）与最小检索索引（`trackIndex` 上限 3000），确保状态体积远低于阈值。
- **纯 JavaScript**：无宿主扩展依赖；所有请求经 `musicHost.request`，状态经 `musicHost.state` / `musicHost.saveState` 落盘。

## 支持能力

| 能力 | 状态 | 说明 |
|---|---|---|
| 搜索 | ✅ | `search.tracks`、`search.artists`、`search.albums`；`search.users` / `search.playlists` / `search.podcastShows` 返回空分页 |
| 曲目详情 | ✅ | `track.detail`，优先从完整曲目缓存还原；缓存缺失时用 `trackIndex` 的 hash 重取详情，仍拿不到则返回可读错误 |
| 播放取流 | ✅ | `stream.resolve`，按音质优先级降级；支持完整缓存或最小 `trackIndex`（`hash + duration`）恢复；付费 / VIP / 版权受限返回可读错误，不绕过限制 |
| 歌词 | ✅ | `lyric.get`：`lrc` / `translated` / `romaji`；KRC 可可靠转换时输出 `yrc` / `ytlrc` / `yromalrc`；KRC 失败自动尝试其余候选并降级 LRC，`message` 给出诊断；支持最小索引恢复 |
| 歌单 | ✅ 只读 | `playlist.get`、`playlist.tracks`「仅读取分页」、`playlist.hot`、`recommend.playlists`；写操作全部返回明确只读错误 |
| 每日推荐 | ✅ 公开推荐 | `recommend.daily`，来自酷狗移动首页公开推荐，非账号个性化每日推荐 |
| 私人 FM | ✅ 公开推荐流 | `recommend.fm`、`fm.trash`；公开推荐源轮换流（非账号画像），`fm.trash` 记录本地不喜欢并在后续 FM 排除 |
| 榜单 | ✅ | `charts.list`，榜单歌单 ID 使用 `900000000 + rankid` 命名空间；`playlist.get` / `playlist.tracks` 自动识别榜单 |
| 艺人 / 专辑 | ✅ | `artist.detail`、`artist.songs`、`album.detail` |
| MV | ✅ | `mv.detail`，返回 MV 元数据、候选码率地址与请求头；部分曲目无 MV ID |
| 评论 | ✅ 只读 | `comments.get`（`{ id, limit, offset }` 返回 `{ hot, items, total }`）；不声明 `comment` 能力；发布 / 删除评论返回只读错误 |
| 账号 | ✅ Cookie / 扫码 | `auth.state`、`auth.account`、`auth.login.cookie`、`auth.qr.create`、`auth.qr.poll`、`auth.logout`；不声明 `auth.sms`，手机号 / 短信登录明确报不支持 |
| 收藏 / 用户歌单 | ❌ 未支持 | 无稳定公开网页接口，不声明对应能力；`playlist.user` 返回空列表，`like.set` 返回只读错误；页面不能当作已支持 |
| 播客 / 用户主页 / Wiki / 搜索用户、歌单、播客 | ❌ 未实现 | 不写入 `@capabilities`，宿主不展示对应入口；相关搜索方法返回空分页 |
| 无损 / 高品质取流 | ❌ 未承诺 | 公开接口对 HQ/SQ hash 仍返回 128K 地址；按优先级请求并降级，不宣称 HQ / SQ / 无损 |

- 当前源码：[`plugins/kugou/plugin.js`](plugins/kugou/plugin.js)。
- `@capabilities`：`search, track, stream, lyric, playlist, recommend, recommend.public, fm, chart, artist, album, mv, auth, auth.cookie, auth.qr`。
- 插件分正式版 | 测试版双通道，随宿主「设置 → 更新渠道」切换；稳定版只接收正式版本，测试版可额外接收测试版更新。

## 安装

- 应用内「设置 → 插件管理」或插件页的「官方插件」卡片一键安装 | 更新：宿主会从本仓库最新 Release 下载 `kugou.js` 并比较 `@version`。如果当前宿主目录尚未收录 `kugou`，请使用下面的地址导入或文件导入。
- 手动安装地址：<https://github.com/ciaotanjiajun/Music-Plugin-Kugou/releases/latest/download/kugou.js>
- 也可以在播放器插件页「＋」里「从地址导入」或「从文件导入」该 `.js`「Android 走 SAF」。
- 安装后落盘在宿主数据目录 `<数据根>/plugins/kugou/`「`plugin.js` | `manifest.json` | `state.json`」；Windows 与 Android 完全同构。

## 插件协议

- 单文件 UTF-8 JavaScript，头部 JSDoc 声明 `@id kugou`、`@name 酷狗音乐`、`@version`、`@author`、`@description 酷狗音乐在线源`、`@capabilities`、`@updateUrl`；
- 导出 `module.exports = { dispatch(method, params) }`；
- 当前 `kugou` 插件实现的方法：`handshake`、`shutdown`、`search.tracks` / `search.artists` / `search.albums`、`track.detail`、`stream.resolve`、`lyric.get`、`playlist.get` / `playlist.tracks`「仅读取分页」/ `playlist.hot`、`recommend.playlists` / `recommend.daily` / `recommend.fm`、`fm.trash`、`charts.list`、`artist.detail` / `artist.songs`、`album.detail`、`mv.detail`、`comments.get`、`auth.state` / `auth.account` / `auth.login.cookie` / `auth.qr.create` / `auth.qr.poll` / `auth.logout`；
- 未实现的搜索分类返回 `{ items: [], total: 0, limit, offset, hasMore: false }`；未实现的方法返回 `method not found` 错误；`like.set`、`comments.add` / `comments.delete` 与歌单写操作（`playlist.create` / `playlist.subscribe` / `playlist.update` / `playlist.delete` / `playlist.reorder` 及 `playlist.tracks` 写分支）返回可读的「只读」错误；
- **曲目缓存与最小索引**：宿主 `Track.id` 为整数，酷狗取流 / 歌词检索需要 `hash`，插件以酷狗 `album_audio_id` 作为 `Track.id`，在 `state.json` 的 `tracks` 中维护最多 400 条完整映射「id → hash / 高品质 hash / 专辑 / 时长 / 付费标记 / mvId」，并在 `trackIndex` 中维护最多 3000 条最小检索映射 `id → "hash|durationMs"`（旧版 `state.tracks` 会在加载时自动迁移出索引）；保存前 `pruneStateLimits()` 会把状态裁剪到约 1.2 MB 以内，避免宿主 2 MB 静默丢弃。`stream.resolve` / `lyric.get` 在完整缓存缺失时直接用最小索引恢复；`track.detail` 用索引 hash 重取详情，取不到则返回可读错误；
- **`stream.resolve`**：入参 `{ids, br}`，返回 `{ "<id>": { url, headers } }`；按请求音质从高到低尝试，实际音质以接口返回为准；全部失败抛出可读错误，部分失败保留成功项；
- **`lyric.get`**：入参 `{id, withRomaji}`，返回 `{lrc, translated, romaji, yrc, ytlrc, yromalrc, message}`；`yrc` 每行 `[行开始毫秒,行时长毫秒](字开始毫秒,字时长毫秒,0)字…`，字时间戳为绝对毫秒、最后一个字结束等于行开始 + 行时长，词曲编署名行时长与字时长为 0 且不逐字切分；`ytlrc` / `yromalrc` 为与 `yrc` 对齐的 `[mm:ss.xxx]` 行级文本，不随 `withRomaji` 变化；KRC 下载 / 解析失败会自动继续尝试其余 KRC 候选与 LRC 候选，降级时 `yrc` / `ytlrc` / `yromalrc` 为空字符串，`message` 写明失败原因；
- **`recommend.fm` / `fm.trash`**：`recommend.fm` 无参数返回 10 首公开推荐流曲目，每次调用按轮换页推进并排除最近 60 首与本地不喜欢的 120 首；`fm.trash` 入参 `{id}` 将曲目标记为本机不喜欢（仅本地状态），不向酷狗账号写入任何数据；
- **`comments.get`**：入参 `{id, limit, offset}`，返回 `{hot, items, total}` 分页评论；仅公开只读接口，发布 / 删除评论返回只读错误；
- **`mv.detail`**：入参 `{id}`，返回 `SourceMv` 结构 `{id, name, artistName, artistId, coverUrl, durationMs, playCount, publishTime, url, urls, headers}`，`id` 来自搜索 / 榜单结果映射的 `mvId`；
- **账号**：`auth.account` 返回 `{loggedIn, userId, nickname, avatarUrl, vip}`；`auth.login.cookie` 入参 `{raw}`，校验成功才落盘；`auth.qr.create` 返回 `{key, url}`，`auth.qr.poll` 入参 `{key}` 返回 `{status: waiting|scanned|authorized|expired|failed, message, account}`；授权成功后经 `autologin` 校验有效才写入 `state.json`；登录态失效时清理本地会话；登出清理 Cookie / token 与 `state.json` 中账号字段；
- 完整协议与宿主 API 见主程序仓库的 [`docs/PLUGIN_PROTOCOL.md`](https://github.com/ciaotanjiajun/Music/blob/main/docs/PLUGIN_PROTOCOL.md)。

## 发布与 CI

推送 `main` 触发 GitHub Actions「Publish KuGou plugin」自动发布，产物为 `kugou.js`「内容与 `plugins/kugou/plugin.js` 完全一致」，并附带 SHA-256。

| 通道 | `@version` 格式 | Tag | Release 类型 |
|---|---|---|---|
| 正式版 | `YYYY.MM.DD` | `kugou-vYYYY.MM.DD` | 普通 Release，作为 Latest |
| 测试版 | `YYYY.MM.DD.N`「N 为当天第 N 版」 | `kugou-vYYYY.MM.DD.N` | Pre-release |

- 工作流校验 `@version` 格式；带 `.N` 的版本自动标记 `prerelease=true`；
- 已发布版本不可覆盖：若同一 tag 已存在且已上传 `kugou.js` 的 SHA-256 与本次构建不一致，工作流直接失败，要求递增 `@version`；摘要一致则跳过重复上传；
- 宿主的「检查更新」在稳定渠道只接收正式版本，测试渠道可接收测试版；测试版仅供手动下载与验收，不进入稳定更新通道；
- 双通道均已完成发布：测试版 `2026.12.24.2`「Pre-release，tag `kugou-v2026.12.24.2`」与正式版 `2026.12.24`「普通 Release，Latest，tag `kugou-v2026.12.24`」。

## 已知限制

1. **曲目索引与状态上限**：完整 `state.tracks` 缓存上限 400 条，最小 `trackIndex` 上限 3000 条；两者都未命中的旧曲目（例如清空状态或从其他设备导入本地曲库）需要重新搜索一次。`stream.resolve` 与 `lyric.get` 可仅靠最小索引工作；`track.detail` 在完整缓存缺失时会尝试用索引 hash 重取，重取失败会返回可读错误。保存前会裁剪状态至约 1.2 MB，避免触发宿主 2 MB 静默不保存。
2. **取流音质**：使用酷狗公开网页 / 移动网页接口，实测免费曲目返回 128K MP3；请求 320K / 无损 hash 仍由接口决定实际输出，不宣称无损 / 高品质。版权受限、需要付费或会员权益的曲目返回可读错误，插件不绕过付费、VIP 或 DRM 限制。
3. **账号能力**：支持 Cookie 与扫码登录；手机号 / 短信登录需要 AES / RSA 加密请求体与风控挑战，公开接口无法稳定支持，未实现且未声明，调用时返回「请使用扫码或 Cookie 登录」。登录态仅用于访问该账号本来可以访问的内容。
4. **歌单只读 / 收藏与用户歌单未支持**：歌单写操作（新建、收藏、编辑、排序、删除、添加 / 移除曲目）与歌曲收藏 / 取消收藏均未实现，调用返回明确的「酷狗音乐插件歌单为只读」错误；`playlist.user` 返回空列表。酷狗当前公开网页接口没有稳定的账号收藏 / 用户歌单读取能力，因此不声明相关能力，页面不能当作已支持。宿主 `playlist` 能力是粗粒度开关，仍可能展示写操作按钮，点击后会得到只读错误，已记录为主程序宿主待优化项。
5. **评论只读**：`comments.get` 使用酷狗公开网页评论接口，仅支持读取（含分页 / 偏移）；发布与删除评论需要额外签名密钥，未实现且不声明 `comment` 能力（宿主在发评论入口会显示内置的只读提示）。
6. **FM 与每日推荐非账号个性化**：`recommend.fm` 为基于酷狗移动首页与热门歌单公开预览歌曲的轮换流，不读取账号播放画像；`fm.trash` 仅写入本机 `state.json` 的排除列表，不会同步到酷狗账号。`recommend.daily` 同样来自公开推荐歌曲，非账号个性化每日推荐；声明 `recommend.public` 以允许未登录加载。
7. **MV 范围**：仅当搜索 / 榜单结果带有 MV ID（`mvId`）时可播放；MV 详情与视频地址为公开网页接口，部分 MV 可能因版权、地区或付费限制返回可读错误，不绕过限制。
8. **榜单与歌单 ID**：歌单 ID 直接使用 `specialid`；榜单歌单 ID 使用 `900000000 + rankid` 命名空间，避免与 `specialid` 冲突。
9. **搜索范围**：搜索歌手接口只返回接口当页可获得的有限候选，`total` 为该次返回条数，不代表全站总数；搜索专辑返回接口分页总数。
10. **未实现范围**：播客、用户主页 / 关注、Wiki、搜索用户 / 歌单 / 播客均未实现，也未写入 `@capabilities`。`search.users` / `search.playlists` / `search.podcastShows` 返回空结构。
11. **接口兼容性**：所有接口均为酷狗音乐公开网页 / 移动网页接口，可能随官方调整而变更；接口异常时会返回可读错误，不伪造数据。
12. **宿主适配提示**：若宿主「官方插件」目录尚未添加 `kugou` 条目，可通过本仓库 Release 地址或本地文件导入；宿主登录页当前对非哔哩哔哩源默认提示 Cookie 字段名 `MUSIC_U`，酷狗用户请直接粘贴整串 Cookie 或 `KuGoo` 字段值（插件会解析 `KuGoo` / `userid` + `token`），也可以使用扫码登录。这两个宿主显示问题已反馈给主程序会话，插件仓库不修改主程序。

## 免责声明

1. **用途限制**：本仓库及插件仅供技术研究学习及交流使用，严禁用于任何商业用途或非法牟利行为。
2. **商标与版权**：文中提及的「酷狗音乐」等商标及产品名称，其商标权与著作权均归其合法所有者所有。
3. **第三方实现**：本插件为第三方个人学习实现，与酷狗音乐官方无任何隶属关系，也未获官方授权或认可；在线接口可能随时变更，不保证可用性与持续兼容，使用风险由使用者自行承担。
4. **账号与凭证**：Cookie / token 仅保存在用户本机宿主数据目录的 `state.json` 中，插件不收集、不上传、不写入日志；用户应妥善保管自己的账号凭证。
5. **版权合规**：请遵守所在地区法律法规及酷狗音乐服务条款，不要使用本插件访问或传播侵权内容，不要绕过付费、会员或版权限制。