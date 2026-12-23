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
- **歌词**：优先获取酷狗 KRC 逐字歌词，插件内置纯 JavaScript Base64 / UTF-8 / DEFLATE(zlib) 解码并转换为协议 v1 的 `yrc` / `ytlrc` / `yromalrc`；KRC 不可用或解码失败时降级 `fmt=lrc` 行级歌词，`yrc` / `ytlrc` / `yromalrc` 返回空字符串，由宿主回退按行线性进度，不伪造时间戳。
- **歌单与榜单**：热门歌单、推荐歌单、歌单详情与曲目分页；56 个官方榜单列表、TOP500 等榜单详情与曲目。
- **推荐**：推荐歌单；每日推荐使用酷狗移动首页公开推荐歌曲「匿名可用，非个性化」，因此声明 `recommend.public`。
- **艺人 / 专辑**：歌手详情与热门歌曲、歌手歌曲分页、专辑详情与曲目。
- **Cookie 登录**：支持粘贴整串 Cookie、`KuGoo=...` 字段值或 `userid=...; token=...`；经酷狗 `autologin` 校验成功后才写入 `state.json`，登出清理本地凭证。
- **纯 JavaScript**：无宿主扩展依赖；所有请求经 `musicHost.request`，状态经 `musicHost.state` / `musicHost.saveState` 落盘。

## 支持能力

| 能力 | 状态 | 说明 |
|---|---|---|
| 搜索 | ✅ | `search.tracks`、`search.artists`、`search.albums`；`search.users` / `search.playlists` / `search.podcastShows` 返回空分页 |
| 曲目详情 | ✅ | `track.detail`，从插件本地曲目缓存还原完整 DTO |
| 播放取流 | ✅ | `stream.resolve`，按音质优先级降级；公开网页接口实测返回 128K MP3，付费 / VIP / 版权受限返回可读错误，不绕过限制 |
| 歌词 | ✅ | `lyric.get`：`lrc` / `translated` / `romaji`；KRC 可可靠转换时输出 `yrc` / `ytlrc` / `yromalrc`，否则三者明确为空串 |
| 歌单 | ✅ 只读 | `playlist.get`、`playlist.tracks`「读取分页」、`playlist.hot`、`recommend.playlists`；不支持新建、编辑、收藏、排序、删除 |
| 每日推荐 | ✅ 公开推荐 | `recommend.daily`，来自酷狗移动首页公开推荐，非账号个性化每日推荐 |
| 榜单 | ✅ | `charts.list`，榜单歌单 ID 使用 `900000000 + rankid` 命名空间；`playlist.get` / `playlist.tracks` 自动识别榜单 |
| 艺人 / 专辑 | ✅ | `artist.detail`、`artist.songs`、`album.detail` |
| 账号 | ✅ Cookie | `auth.state`、`auth.account`、`auth.login.cookie`、`auth.logout`；不声明 `auth.qr` / `auth.sms` |
| 评论 / MV / FM / 播客 / 用户 / Wiki | ❌ 未实现 | 不写入 `@capabilities`，宿主不展示对应入口 |
| 无损 / 高品质取流 | ❌ 未承诺 | 公开接口对 HQ/SQ hash 仍返回 128K 地址；按优先级请求并降级，不宣称 HQ / SQ / 无损 |

- 当前源码：[`plugins/kugou/plugin.js`](plugins/kugou/plugin.js)。
- `@capabilities`：`search, track, stream, lyric, playlist, recommend, recommend.public, chart, artist, album, auth, auth.cookie`。
- 插件分正式版 | 测试版双通道，随宿主「设置 → 更新渠道」切换；稳定版只接收正式版本，测试版可额外接收测试版更新。

## 安装

- 应用内「设置 → 插件管理」或插件页的「官方插件」卡片一键安装 | 更新：宿主会从本仓库最新 Release 下载 `kugou.js` 并比较 `@version`。如果当前宿主目录尚未收录 `kugou`，请使用下面的地址导入或文件导入。
- 手动安装地址：<https://github.com/ciaotanjiajun/Music-Plugin-Kugou/releases/latest/download/kugou.js>
- 也可以在播放器插件页「＋」里「从地址导入」或「从文件导入」该 `.js`「Android 走 SAF」。
- 安装后落盘在宿主数据目录 `<数据根>/plugins/kugou/`「`plugin.js` | `manifest.json` | `state.json`」；Windows 与 Android 完全同构。

## 插件协议

- 单文件 UTF-8 JavaScript，头部 JSDoc 声明 `@id kugou`、`@name 酷狗音乐`、`@version`、`@author`、`@description`、`@capabilities`、`@updateUrl`；
- 导出 `module.exports = { dispatch(method, params) }`；
- 当前 `kugou` 插件实现的方法：`handshake`、`shutdown`、`search.tracks` / `search.artists` / `search.albums`、`track.detail`、`stream.resolve`、`lyric.get`、`playlist.get` / `playlist.tracks`「仅读取分页」/ `playlist.hot`、`recommend.playlists` / `recommend.daily`、`charts.list`、`artist.detail` / `artist.songs`、`album.detail`、`auth.state` / `auth.account` / `auth.login.cookie` / `auth.logout`；
- 未实现的搜索分类返回 `{ items: [], total: 0, limit, offset, hasMore: false }`；未实现的方法返回 `method not found` 错误；歌单写操作返回可读的「不支持修改歌单」错误；
- **曲目缓存**：宿主 `Track.id` 为整数，酷狗取流 / 歌词检索需要 `hash`，插件以酷狗 `album_audio_id` 作为 `Track.id`，在 `state.json` 的 `tracks` 中维护约 1200 条 LRU 映射「id → hash / 高品质 hash / 专辑 / 时长 / 付费标记」；缓存缺失时返回「未找到酷狗曲目缓存，请重新搜索」；
- **`stream.resolve`**：入参 `{ids, br}`，返回 `{ "<id>": { url, headers } }`；按请求音质从高到低尝试，实际音质以接口返回为准；全部失败抛出可读错误，部分失败保留成功项；
- **`lyric.get`**：入参 `{id, withRomaji}`，返回 `{lrc, translated, romaji, yrc, ytlrc, yromalrc, message}`；`yrc` 每行 `[行开始毫秒,行时长毫秒](字开始毫秒,字时长毫秒,0)字…`，字时间戳为绝对毫秒、最后一个字结束等于行开始 + 行时长，词曲编署名行时长与字时长为 0 且不逐字切分；`ytlrc` / `yromalrc` 为与 `yrc` 对齐的 `[mm:ss.xxx]` 行级文本，不随 `withRomaji` 变化；
- **账号**：`auth.account` 返回 `{loggedIn, userId, nickname, avatarUrl, vip}`；`auth.login.cookie` 入参 `{raw}`，校验成功才落盘；登录态失效时清理本地会话；登出清理 Cookie 与 `state.json` 中账号字段；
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
- 首版验收发布为测试版 `2026.12.24.1`「Pre-release，tag `kugou-v2026.12.24.1`」，验收通过后再发布正式版 `2026.12.24`「tag `kugou-v2026.12.24`」。

## 已知限制

1. **曲目缓存依赖**：取流与歌词依赖 `state.json` 的曲目缓存；宿主本地曲库里的旧曲目若 ID 不在缓存内（例如缓存被清理或从其他设备导入）需要重新搜索一次。缓存上限约 1200 条。
2. **取流音质**：使用酷狗公开网页 / 移动网页接口，实测免费曲目返回 128K MP3；请求 320K / 无损 hash 仍由接口决定实际输出，不宣称无损 / 高品质。版权受限、需要付费或会员权益的曲目返回可读错误，插件不绕过付费、VIP 或 DRM 限制。
3. **账号能力**：仅支持 Cookie 登录；扫码与手机号 / 短信登录接口需要额外签名或未公开协议，未实现且未声明。登录 Cookie 由用户自行从已登录的酷狗网页复制，仅用于访问该账号本来可以访问的内容。
4. **每日推荐**：`recommend.daily` 为酷狗移动首页公开推荐歌曲，不是账号个性化每日推荐；声明 `recommend.public` 以允许未登录加载。
5. **歌单只读**：公开网页接口不提供歌单写操作；不支持新建、编辑、收藏、排序、删除歌单或收藏歌曲。`playlist.tracks` 仅支持 `{id | pid, offset, limit}` 分页读取；传入管理参数会得到可读错误。
6. **榜单与歌单 ID**：歌单 ID 直接使用 `specialid`；榜单歌单 ID 使用 `900000000 + rankid` 命名空间，避免与 `specialid` 冲突。
7. **搜索范围**：搜索歌手接口只返回接口当页可获得的有限候选，`total` 为该次返回条数，不代表全站总数；搜索专辑返回接口分页总数。
8. **未实现范围**：评论、MV、FM、播客、用户主页 / 关注、Wiki、搜索用户 / 歌单 / 播客均未实现，也未写入 `@capabilities`。`search.users` / `search.playlists` / `search.podcastShows` 返回空结构。
9. **接口兼容性**：所有接口均为酷狗音乐公开网页 / 移动网页接口，可能随官方调整而变更；接口异常时会返回可读错误，不伪造数据。
10. **宿主适配提示**：若宿主「官方插件」目录尚未添加 `kugou` 条目，可通过本仓库 Release 地址或本地文件导入；宿主登录页当前对非哔哩哔哩源默认提示 Cookie 字段名 `MUSIC_U`，酷狗用户请直接粘贴整串 Cookie 或 `KuGoo` 字段值（插件会解析 `KuGoo` / `userid` + `token`）。

## 免责声明

1. **用途限制**：本仓库及插件仅供技术研究学习及交流使用，严禁用于任何商业用途或非法牟利行为。
2. **商标与版权**：文中提及的「酷狗音乐」等商标及产品名称，其商标权与著作权均归其合法所有者所有。
3. **第三方实现**：本插件为第三方个人学习实现，与酷狗音乐官方无任何隶属关系，也未获官方授权或认可；在线接口可能随时变更，不保证可用性与持续兼容，使用风险由使用者自行承担。
4. **账号与凭证**：Cookie / token 仅保存在用户本机宿主数据目录的 `state.json` 中，插件不收集、不上传、不写入日志；用户应妥善保管自己的账号凭证。
5. **版权合规**：请遵守所在地区法律法规及酷狗音乐服务条款，不要使用本插件访问或传播侵权内容，不要绕过付费、会员或版权限制。