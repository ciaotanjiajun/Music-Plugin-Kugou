# 酷狗音乐插件 | Music-Plugin-Kugou

**「音乐」播放器的酷狗音乐在线源插件仓库**。仓库只维护酷狗音乐 `kugou` 这一个在线源，源码位于 `plugins/kugou/plugin.js`。单文件 UTF-8 JavaScript，可在宿主 QuickJS 运行时直接执行，联网统一走 `musicHost.request`，不依赖平台专属二进制。

## 目录

- [特性概览](#特性概览)
- [支持能力](#支持能力)
- [安装](#安装)
- [插件协议](#插件协议)
- [发布与 CI](#发布与-ci)
- [已知限制](#已知限制)
- [免责声明](#免责声明)

## 特性概览

- **搜索**：歌曲、歌手、专辑、听书与播客专辑 · 支持 `q` / `keyword` 与分页 · 未支持的搜索分类返回空分页，不伪造数据。
- **核心链路**：搜索歌曲 → 曲目详情 → 获取播放地址并播放 → 歌词「行级 + 翻译 / 罗马音 + 逐字」。
- **歌词**：优先获取酷狗 KRC 逐字歌词并转换为协议 v1 `yrc` / `ytlrc` / `yromalrc`；KRC 失败继续尝试其余候选并回退 `lrc`，`message` 给出诊断。索引缺失时按歌曲 ID 自动反查并重建最小检索信息 `hash + durationMs`，不依赖持久化完整曲目缓存。
- **听书 · 播客**：`search.podcastShows` 搜索听书 / 播客节目 · `podcast.recommend` 返回公开推荐中的可播放分集 · `podcast.episodes` 按 `showId` 拉取分集并映射为可播放曲目 · `podcast.detail` 返回节目详情 · 分集复用现有 `stream.resolve`、曲目索引与播放队列。
- **听书账号数据**：`podcast.subscribed` / `podcast.recentVoices` 对应账号订阅与最近收听；酷狗公开接口未提供稳定入口，登录后返回明确的暂不支持错误，不伪造数据。
- **歌单与榜单**：热门歌单、推荐歌单、歌单详情与曲目分页 · 官方榜单列表、榜单详情与曲目 · 歌单与收藏为只读，写操作返回明确错误。
- **推荐 · 每日推荐 · FM**：`recommend.playlists` · `recommend.daily` 使用酷狗移动首页公开推荐 · `recommend.fm` 与 `fm.trash` 为公开推荐流，能力声明 `fm.public`，宿主显示「FM推荐」，不是账号私人 FM。
- **MV**：曲目 `mvId` 映射 · `mv.detail` 返回元数据与公开视频地址。
- **评论只读**：`comments.get` 读取公开评论与分页 · 不声明 `comment` 能力 · 发布 / 删除返回只读错误。
- **艺人 / 专辑**：歌手详情与歌曲分页 · 专辑详情与曲目。
- **登录**：支持 KuGoo 值或整串 Cookie 登录 · 扫码登录 `auth.qr.create` / `auth.qr.poll` · `auth.cookie.help` 返回单字段引导 · `auth.cookie.export` 导出完整 Cookie · 登录后持久化 Cookie · 登出清理插件内 Cookie · 日志不打印凭证。
- **账号资料 · 等级 · 最近在听**：声明 `user` 能力 · `user.detail` 返回账号资料与最近播放（20–30 首，按歌曲 ID 去重并保持最近顺序）· `user.level` 返回听歌等级与升级进度 · 资料接口失败时用登录缓存兜底，最近播放失败或无记录返回空列表并记录日志。
- **状态保护**：保存前裁剪完整缓存与最小索引，状态体积控制在约 1.2 MB 内，避免宿主 2 MB 静默不保存。

## 支持能力

| 能力 | 状态 | 说明 |
|---|---|---|
| 搜索 | ✅ | `search.tracks` · `search.artists` · `search.albums` · `search.podcastShows` · `search.users` / `search.playlists` 返回空分页 |
| 曲目详情 | ✅ | `track.detail` · 缓存缺失时用最小索引重建，仍失败返回可读错误 |
| 播放取流 | ✅ | `stream.resolve` · 按音质优先级降级 · 索引缺失时按歌曲 ID 自动重建 · 付费 / VIP / 版权限制返回可读错误 |
| 歌词 | ✅ | `lyric.get` · 行级 `lrc` / `translated` / `romaji` · KRC 转换逐字 `yrc` / `ytlrc` / `yromalrc` · KRC 失败回退 LRC · 索引缺失自动重建 |
| 歌单 | ✅ 只读 | `playlist.get` · `playlist.tracks` · `playlist.hot` · `recommend.playlists` · 写操作返回只读错误 |
| 每日推荐 | ✅ 公开推荐 | `recommend.daily` · 来自酷狗公开首页，非账号个性化 |
| FM 推荐 | ✅ 公开推荐流 | `recommend.fm` · `fm.trash` · 能力 `fm.public` · 宿主显示「FM推荐」，非账号私人 FM |
| 榜单 | ✅ | `charts.list` · 榜单 ID 使用 `900000000 + rankid` · 同步支持 `playlist.get` / `playlist.tracks` |
| 艺人 / 专辑 | ✅ | `artist.detail` · `artist.songs` · `album.detail` |
| 听书 / 播客内容 | ✅ 公开接口 | `search.podcastShows` · `podcast.recommend` · `podcast.episodes` · `podcast.detail` · 分集复用 `stream.resolve` 与播放队列 · 能力 `podcast` |
| 听书账号订阅 / 最近收听 | ❌ 未支持 | `podcast.subscribed` · `podcast.recentVoices` · 未登录提示先登录 · 已登录返回明确暂不支持错误，不伪造数据 |
| MV | ✅ | `mv.detail` · 返回公开视频地址与请求头 |
| 评论 | ✅ 只读 | `comments.get` · 不声明 `comment` · 发布 / 删除返回只读错误 |
| 账号 | ✅ Cookie / 扫码 | `auth.state` · `auth.account` · `auth.cookie.help` · `auth.cookie.export` · `auth.login.cookie` · `auth.qr.create` · `auth.qr.poll` · `auth.logout` |
| 账号资料 · 等级 · 最近在听 | ✅ | `user.detail` · `user.level` · 能力 `user` · 返回真实资料、等级进度与最近播放；缺失字段返回真实 0 或空值 |
| 收藏 · 用户歌单 | ❌ 未支持 | 未声明能力 · `like.set` 与歌单写操作返回只读错误 · `playlist.user` 返回空列表 · 页面不得当作已支持 |
| 关注 / Wiki | ❌ 未实现 | 不提供关注 / 取关与 Wiki · 不写入 `@capabilities` |
| 无损 / 高品质取流 | ❌ 未承诺 | 按优先级请求并降级，实际音质以接口返回为准 |

- 当前源码：[`plugins/kugou/plugin.js`](plugins/kugou/plugin.js)。
- `@capabilities`：`search, track, stream, lyric, playlist, recommend, recommend.daily, recommend.public, fm.public, chart, artist, album, mv, auth, auth.cookie, auth.qr, podcast, user`。
- 插件分正式版 | 测试版双通道，随宿主「设置 → 更新渠道」切换。

## 安装

- 应用内「设置 → 插件管理」或插件页「官方插件」一键安装 / 更新：宿主从本仓库最新 Release 下载 `kugou.js` 并比较 `@version`。
- 手动安装地址：<https://github.com/ciaotanjiajun/Music-Plugin-Kugou/releases/latest/download/kugou.js>
- 也可在插件页「＋」里「从地址导入」或「从文件导入」该 `.js`。
- 安装后落盘在宿主数据目录 `<数据根>/plugins/kugou/`：`plugin.js` | `manifest.json` | `state.json`。

## 插件协议

- 单文件 UTF-8 JavaScript · 头部 JSDoc 声明 `@id kugou`、`@name 酷狗音乐`、`@version`、`@author`、`@description 酷狗音乐在线源`、`@capabilities`、`@updateUrl`。
- 导出 `module.exports = { dispatch(method, params) }`。
- 已实现方法：`handshake` · `shutdown` · `search.tracks` / `search.artists` / `search.albums` / `search.podcastShows` · `track.detail` · `stream.resolve` · `lyric.get` · `playlist.get` / `playlist.tracks` / `playlist.hot` · `recommend.playlists` / `recommend.daily` / `recommend.fm` · `fm.trash` · `podcast.recommend` / `podcast.episodes` / `podcast.detail` / `podcast.subscribed` / `podcast.recentVoices` · `charts.list` · `artist.detail` / `artist.songs` · `album.detail` · `mv.detail` · `comments.get` · `auth.state` / `auth.account` / `auth.cookie.help` / `auth.cookie.export` / `auth.login.cookie` / `auth.qr.create` / `auth.qr.poll` / `auth.logout` · `user.detail` / `user.level`。
- 未实现的搜索分类返回 `{ items: [], total: 0, limit, offset, hasMore: false }`；歌单写操作、`like.set`、`comments.add` / `comments.delete` 返回可读只读错误。
- **曲目索引**：`Track.id` 使用酷狗 `album_audio_id`；`state.tracks` 保存完整映射，`state.trackIndex` 保存最小检索映射 `id → "hash|durationMs"`。`stream.resolve` / `lyric.get` / `track.detail` / `comments.get` 在索引缺失时按歌曲 ID 自动反查并重建索引；重建失败时在错误或 `lyric.get` 的 `message` 中返回诊断原因。
- **`stream.resolve`**：入参 `{ ids, br }`，返回 `{ "<id>": { url, headers } }`；按请求音质从高到低尝试，全部失败抛出可读错误，部分失败保留成功项。
- **听书 · 播客方法**：`search.podcastShows` 入参 `{ q, limit, offset }`，经酷狗听书公开搜索与节目详情聚合返回 `{ items, total, limit, offset, hasMore }`，节目字段含 `id` / `name` / `coverUrl` / `description` / `showId` / `showName` / `author` / `sourceId`；`podcast.recommend` 入参 `{ limit }` 返回可播放分集；`podcast.episodes` 入参 `{ showId, showName, limit, offset, asc }`，支持升序与降序分页，分集字段含 `showId` / `showName` / `coverUrl` / `durationMs` / `author` / `sourceId` / `song`，`song` 使用 `album_audio_id` 并复用现有取流、曲目索引与播放队列；`podcast.detail` 入参 `{ showId }` 返回节目详情。`podcast.subscribed` / `podcast.recentVoices` 未登录时提示先登录，已登录时返回明确的暂不支持错误。
- **听书取流诊断**：听书推荐、搜索、节目详情与分集使用酷狗公开长音频网关的标准 Android 公共参数，不内置账号或密钥；请求自动复用现有 Cookie / 扫码登录态。章节 `hash` / `hash_320` 与时长写入 `state.tracks` / `state.trackIndex`，经 `getSongInfo.php` 取流，免费章节返回直链与 `stream.resolve` 请求头，付费或 VIP 章节返回「需要付费 / 会员权益」等可读错误，不绕过限制。日志只记录公开曲目 ID 与错误摘要，不记录 Cookie 或完整请求签名。
- **测试**：已用真实联网脚本验证听书搜索、节目详情、推荐分集、分集升序 / 降序分页、免费章节取流与 CDN 可达性、付费章节错误提示、`state.tracks` 裁剪后凭 `state.trackIndex` 冷启动取流，以及账号级方法未登录 / 已登录提示；脚本为本地验证工具，不随仓库发布。
- **`lyric.get`**：入参 `{ id, withRomaji }`，返回 `{ lrc, translated, romaji, yrc, ytlrc, yromalrc, message }`；`yrc` 每行 `[行开始毫秒,行时长毫秒](字开始毫秒,字时长毫秒,0)字…`；没有逐字歌词时 `yrc` / `ytlrc` / `yromalrc` 返回空字符串，由宿主回退按行线性进度；KRC 失败回退 LRC 时 `message` 写明原因。
- **`recommend.fm` / `fm.trash`**：公开推荐流每次返回 10 首，按轮换页推进并排除最近与本地不喜欢的曲目；`fm.trash` 仅写入本机状态。
- **`comments.get`**：入参 `{ id, limit, offset }`，返回 `{ hot, items, total }`；只读。
- **`mv.detail`**：入参 `{ id }`，返回 `SourceMv` 结构；`id` 来自搜索或榜单结果映射的 `mvId`。
- **账号**：`auth.cookie.help` 返回 `{ mode: "single", fields: ["KuGoo"], summary, steps, placeholder }`；`auth.login.cookie` 接受 KuGoo 完整值或整串 Cookie，缺字段时明确提示缺少 `KugooID` 或 `t`；`auth.cookie.export` 已登录返回 `{ cookie }`，未登录报「当前未登录，无法导出 Cookie」；`auth.qr.create` 返回 `{ key, url }`，`auth.qr.poll` 返回状态与账号；Cookie 与扫码登录都经 `autologin` 校验后写入 `state.json`；`auth.logout` 清理插件内 Cookie / token。
- **`user.detail`**：入参 `{ uid, limit }`，返回 `{ userId, nickname, avatarUrl, signature, follows, followeds, eventCount, listenSongs, birthdayMs, province, city, recentSongs }`；未登录返回全 0 / 空资料与空 `recentSongs`；已登录读取酷狗账号资料接口，失败时用 `state.auth` 或 Cookie 中缓存的昵称、头像、userId 兜底并记录日志；最近播放默认最多 30 首，映射为现有酷狗曲目 DTO，按歌曲 ID 去重并保持最近顺序，接口失败或无记录返回空数组并记录日志，不抛错。
- **`user.level`**：入参 `{}`，返回 `{ level, progress, listenSongs, nextPlayCount }`；未登录或接口失败返回全 0；已登录读取真实等级与点数，`progress` 按当前等级点数区间计算并截断到 0–1；酷狗等级接口不提供听歌首数与下一级所需首数，`listenSongs` / `nextPlayCount` 返回真实 0。
- 完整协议与宿主 API 见主程序仓库 [`docs/PLUGIN_PROTOCOL.md`](https://github.com/ciaotanjiajun/Music/blob/main/docs/PLUGIN_PROTOCOL.md)。

## 发布与 CI

推送 `main` 触发 GitHub Actions「Publish KuGou plugin」自动发布，产物 `kugou.js` 与 `plugins/kugou/plugin.js` 完全一致，附 SHA-256。

- 当前 `main` 版本：`2026.12.24.6`（测试版，Tag `kugou-v2026.12.24.6`，Pre-release，用于账号资料 / 等级 / 最近在听能力验收）。
- 正式渠道当前最新：`2026.12.24`（Tag `kugou-v2026.12.24`）；下一正式版按实际发布日期发布。
- 版本日期取实际发布当天；同一天多个测试版只递增末尾序号，不写未来日期。
- 已安装误发版本 `2026.12.25` 的设备无法自动降级，请手动卸载后重装修正测试版（当前 `2026.12.24.6`）。

| 通道 | `@version` 格式 | Tag | Release 类型 |
|---|---|---|---|
| 正式版 | `YYYY.MM.DD` | `kugou-vYYYY.MM.DD` | 普通 Release · Latest |
| 测试版 | `YYYY.MM.DD.N` | `kugou-vYYYY.MM.DD.N` | Pre-release |

- 工作流校验 `@version` 格式；带 `.N` 的版本自动标记 `prerelease=true`。
- 已发布版本不可覆盖：同一 tag 下 `kugou.js` 摘要不一致时工作流失败，需递增 `@version`。
- 稳定渠道只接收正式版，测试渠道可额外接收测试版。

## 已知限制

1. **索引自动重建**：`state.tracks` 上限 400 条，`state.trackIndex` 上限 3000 条；索引缺失时按歌曲 ID 自动反查并重建，若公开接口未返回可用音源标识则需重新搜索该歌曲。听书分集同样写入最小索引 `id → "hash|durationMs"`，冷启动后无需完整曲目缓存即可取流。
2. **取流音质**：使用酷狗公开网页 / 移动网页接口，实际音质以接口返回为准；付费、VIP 或版权受限曲目与听书章节返回可读错误，不绕过限制。
3. **账号能力**：支持 Cookie 与扫码登录；手机号 / 短信登录需要额外加密与风控校验，未实现且未声明，调用时返回明确提示。账号级听书订阅与最近收听未实现：公开长音频接口可匿名读取推荐、搜索、专辑详情与分集，但账号级听书历史 / 收藏只出现在酷狗官方 IoT SDK `UltimateLongAudioApi` 的相对路径映射中，文档明确实际域名、签名和公共参数由 SDK 统一追加；公开网关尝试 `/longaudio/play/history/*` 返回 404，`favorite/album/list` 返回 502，无法稳定访问。因此 `podcast.subscribed` / `podcast.recentVoices` 不伪造数据，已登录时返回明确暂不支持错误。
4. **歌单只读 · 收藏 / 用户歌单未支持**：新建、收藏、编辑、排序、删除、添加 / 移除曲目与歌曲收藏均返回只读错误；`playlist.user` 返回空列表。宿主 `playlist` 能力为粗粒度开关，可能仍展示写操作按钮，点击后会得到只读错误，页面不能当作已支持。
5. **评论只读**：`comments.get` 仅支持读取公开评论；发布、删除评论未实现且未声明 `comment` 能力。
6. **FM / 每日推荐非账号个性化**：`recommend.fm` 来自公开首页与热门歌单预览歌曲，`recommend.daily` 来自公开首页；`fm.trash` 仅写入本机状态，不同步酷狗账号。
7. **MV 范围**：仅搜索 / 榜单结果带 `mvId` 时可播放；受版权、地区或付费限制时返回可读错误。
8. **榜单与歌单 ID**：歌单 ID 使用 `specialid`；榜单歌单 ID 使用 `900000000 + rankid`。
9. **搜索范围**：搜索歌手返回接口当页有限候选；搜索专辑返回接口分页总数。
10. **未实现范围**：关注 / 取关、Wiki、搜索用户 / 歌单、账号听书订阅与最近收听未实现且未声明对应细项能力；账号资料、等级、最近在听已实现并声明 `user`；听书 / 播客推荐、搜索、分集与详情已实现并声明 `podcast`。
11. **听书接口兼容性**：听书推荐、搜索、节目详情与分集来自酷狗公开长音频网关；接口可能随官方调整变更，异常时返回可读错误，不伪造数据。VIP / 付费听书取流依赖现有登录态与 `getSongInfo.php` 返回，不绕过付费或 DRM 限制。
12. **接口兼容性**：酷狗公开接口可能随官方调整变更，异常时返回可读错误，不伪造数据。
13. **账号资料与等级字段**：`user.detail` 资料与最近播放依赖酷狗账号接口与当前登录 Cookie / token；接口失败或无记录时不抛错，资料使用登录缓存兜底，最近播放返回空数组并记录日志。`user.level` 使用酷狗等级接口按当前登录 userId 查询，平台不提供听歌首数与升级所需首数，因此 `listenSongs` / `nextPlayCount` 为 0；接口不可用时返回全 0 并记录日志。
14. **宿主适配**：宿主已支持 `auth.cookie.help` / `auth.cookie.export`、`recommend.daily`、`fm.public`、`user` 能力与播客页模型；旧宿主若未消费新方法，仍可直接粘贴 KuGoo 值或整串 Cookie 登录。

## 免责声明

1. **用途限制**：本仓库及插件仅供技术研究学习及交流使用，严禁商业用途或非法牟利。
2. **商标与版权**：文中「酷狗音乐」等商标及产品名称的权利归其合法所有者所有。
3. **第三方实现**：本插件为第三方个人学习实现，与酷狗音乐官方无任何隶属关系，也未获官方授权或认可；不内置账号、私有密钥或绕过付费 / 会员 / 版权限制的逻辑；接口可能随时变更，不保证持续兼容。
4. **账号与凭证**：Cookie / token 仅保存在用户本机宿主数据目录的 `state.json`；插件不收集、不上传、不写入日志。
5. **版权合规**：请遵守当地法律法规及酷狗音乐服务条款，不要访问或传播侵权内容，不要绕过付费、会员或版权限制。