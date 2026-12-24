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

- **搜索**：歌曲、歌手、专辑、歌单、听书与播客专辑 · 歌曲 / 歌手 / 专辑搜索统一使用酷狗移动端 v3 接口（`mobiles.kugou.com/api/v3/search/song|singer|album`），歌单搜索使用 `mobiles.kugou.com/api/v3/search/special`，按真实返回总数计算分页与 `hasMore`，接口错误抛明确错误码与原因，不再依赖已失效的 `songsearch.kugou.com/song_search_v2` · 支持 `q` / `keyword` 与分页 · 用户搜索未提供稳定公开接口，调用返回明确不支持提示，不返回空分页伪装成功。
- **核心链路**：搜索歌曲 → 曲目详情 → 获取播放地址并播放 → 歌词「行级 + 翻译 / 罗马音 + 逐字」。
- **歌词**：优先获取酷狗 KRC 逐字歌词并转换为协议 v1 `yrc` / `ytlrc` / `yromalrc`；KRC 失败继续尝试其余候选并回退 `lrc`，`message` 给出诊断。索引缺失时按歌曲 ID 自动反查并重建最小检索信息 `hash + durationMs`，不依赖持久化完整曲目缓存。
- **听书 · 播客**：`search.podcastShows` 搜索听书 / 播客节目 · `podcast.recommend` 返回公开推荐中的可播放分集 · `podcast.episodes` 按 `showId` 拉取分集并映射为可播放曲目 · `podcast.detail` 返回节目详情 · 分集复用现有 `stream.resolve`、曲目索引与播放队列。
- **听书账号数据**：`podcast.subscribed` / `podcast.recentVoices` 对应账号订阅与最近收听；酷狗公开接口未提供稳定入口，登录后返回明确的暂不支持错误，不伪造数据。
- **歌单与榜单**：热门歌单、推荐歌单、账号歌单、歌单详情与曲目分页 · 账号歌单按类型分链路取曲目：「我喜欢」走专用喜欢歌曲接口，收藏歌单优先源歌单 `list_create_gid` / `global_collection_id` 接口并在缺失或为空时回退公开 `special/info` + `special/song`，自建 / 私有与「默认收藏」按真实 `type` 走 `/v4/get_list_all_file_v3` · 分页按服务端原始行推进并去重，错误信息带上歌单名、ID 与各路径失败原因 · 官方榜单列表、榜单详情与曲目 · 登录后支持云歌单新建、收藏 / 取消收藏、编辑、删除、曲目添加 / 移除 / 排序与喜欢 / 取消喜欢歌曲，失败返回明确错误。
- **推荐 · 每日推荐 · FM**：`recommend.playlists` · `recommend.daily` 使用酷狗移动首页公开推荐 · `recommend.fm` 与 `fm.trash` 为公开推荐流，能力声明 `fm.public`，宿主显示「FM推荐」，不是账号私人 FM。
- **MV**：曲目 `mvId` 映射 · `mv.detail` 返回元数据与公开视频地址。
- **评论只读**：`comments.get` 读取公开评论与分页 · 不声明 `comment` 能力 · 发布 / 删除返回只读错误。
- **艺人 / 专辑**：歌手详情与歌曲分页 · 专辑详情与曲目。
- **登录**：支持 KuGoo 值或整串 Cookie 登录（正确解析 `a_id`，缺省按网页端 `1005`，不再默认 `1014`）· 扫码登录 `auth.qr.create` / `auth.qr.poll` 全程统一 `appid=1005`（创建、`qrcode_txt`、官方 `url`、轮询、保存的 `auth.appid`）· 状态 `0` 过期、`1` 等待、`2`/`3` 已扫码、`4` 已授权，其他值失败并附原始状态与错误码 · 复用创建时的设备参数、Set-Cookie 会话 · 已授权先校验并保存 `1005` 登录态，再用同一二维码尝试获取 `appid=3116` 概念版凭证并按 appid 分别保存（失败不阻断主登录）· `validateAuth` 区分凭证失效与网络 / HTTP / 空白响应，只有服务端明确凭证失效才清理本地登录态 · `auth.cookie.help` 返回单字段引导 · `auth.cookie.export` 导出完整 Cookie · 登出清理插件内 Cookie · 日志只记录字段名与错误码，不打印 Cookie / token。
- **账号资料 · 等级 · 最近在听**：声明 `user` 能力 · `user.detail` 需要与登录凭证匹配的 `appid=1005` 凭证，读取 `/v3/get_my_info` 真实资料与 `/playhistory/v1/get_songs` 最近播放（最多 30 首，按歌曲 ID 去重并保持最近顺序）· 昵称、头像、签名、生日、省/市行政区划代码、听歌量按真实响应层级与字段解析，中文省/市名称映射为 6 位行政区划代码 · 关注数 / 粉丝数优先读取真实关系接口快照总数 · `user.level` 按当前凭证 `appid`（`1005` 标准版 / `3116` 概念版）匹配对应签名并携带 token 请求 `/v2/get_grade_info`，返回真实等级、进度、点数与下一等级所需点数 · 资料、最近播放、等级任一接口失败均抛出明确错误，不返回伪造的 `Lv.0`、`0` 听歌量或空资料；只有接口成功且确实无数据时才返回空态。
- **账号关系 · 收藏**：声明 `user.follows` · `user.followers` · `user.subscribedArtists` · `user.subscribedAlbums` · 读取当前登录账号的真实关注用户、粉丝、关注歌手与收藏专辑列表，支持 `limit` / `offset` 分页 · 关注 / 粉丝 / 关注歌手优先使用已保存的 `appid=3116` 概念版凭证，未取得时使用 `appid=1005` 标准凭证调用同接口；收藏专辑固定使用 `appid=1005` 凭证，禁止拿一个 appid 的 token 调另一个 appid · 失败、未登录、凭证 appid 不匹配或 Cookie 失效抛明确错误，不返回空数组假装无数据，日志不打印凭证 · 用户动态未找到稳定公开接口，不声明 `user.events`，调用返回明确不支持错误。
- **状态保护**：保存前裁剪完整缓存与最小索引，状态体积控制在约 1.2 MB 内，避免宿主 2 MB 静默不保存。

## 支持能力

| 能力 | 状态 | 说明 |
|---|---|---|
| 搜索 | ✅ | `search.tracks` · `search.artists` · `search.albums` · `search.playlists` · `search.podcastShows`；`search.users` 返回明确不支持提示 |
| 曲目详情 | ✅ | `track.detail` · 缓存缺失时用最小索引重建，仍失败返回可读错误 |
| 播放取流 | ✅ | `stream.resolve` · 按音质优先级降级 · 索引缺失时按歌曲 ID 自动重建 · 付费 / VIP / 版权限制返回可读错误 |
| 歌词 | ✅ | `lyric.get` · 行级 `lrc` / `translated` / `romaji` · KRC 转换逐字 `yrc` / `ytlrc` / `yromalrc` · KRC 失败回退 LRC · 索引缺失自动重建 |
| 歌单 | ✅ 读写 | `playlist.get` · `playlist.tracks` · `playlist.hot` · `playlist.user` · `playlist.likedIds` · `recommend.playlists` · 登录后写操作 `playlist.create` / `subscribe` / `update` / `delete` / `reorder` / `tracks` 添加移除与 `like.set` |
| 每日推荐 | ✅ 公开推荐 | `recommend.daily` · 来自酷狗公开首页，非账号个性化 |
| FM 推荐 | ✅ 公开推荐流 | `recommend.fm` · `fm.trash` · 能力 `fm.public` · 宿主显示「FM推荐」，非账号私人 FM |
| 榜单 | ✅ | `charts.list` · 榜单 ID 使用 `900000000 + rankid` · 同步支持 `playlist.get` / `playlist.tracks` |
| 艺人 / 专辑 | ✅ | `artist.detail` · `artist.songs` · `album.detail` |
| 听书 / 播客内容 | ✅ 公开接口 | `search.podcastShows` · `podcast.recommend` · `podcast.episodes` · `podcast.detail` · 分集复用 `stream.resolve` 与播放队列 · 能力 `podcast` |
| 听书账号订阅 / 最近收听 | ❌ 未支持 | `podcast.subscribed` · `podcast.recentVoices` · 未登录提示先登录 · 已登录返回明确暂不支持错误，不伪造数据 |
| MV | ✅ | `mv.detail` · 返回公开视频地址与请求头 |
| 评论 | ✅ 只读 | `comments.get` · 不声明 `comment` · 发布 / 删除返回只读错误 |
| 账号 | ✅ Cookie / 扫码 | `auth.state` · `auth.account` · `auth.cookie.help` · `auth.cookie.export` · `auth.login.cookie` · `auth.qr.create` · `auth.qr.poll` · `auth.logout` |
| 账号资料 · 等级 · 最近在听 | ✅ | `user.detail` · `user.level` · 能力 `user` · 返回真实资料、等级进度与最近播放；接口失败抛明确错误，不用 `Lv.0` / `0` / 空资料掩盖；`follows` / `followeds` 优先取真实关系接口快照 |
| 关注用户 | ✅ 只读 | `user.follows` · 能力 `user.follows` · 从 `/v4/follow_list` 混合快照中按用户行映射 `SourceUserInfo`，不把歌手伪装成用户 |
| 粉丝 | ✅ 只读 | `user.followers` · 能力 `user.followers` · 读取 `/v2/fans_list` 真实粉丝快照 |
| 关注歌手 | ✅ 只读 | `user.subscribedArtists` · 能力 `user.subscribedArtists` · 从 `/v4/follow_list` 按 `singerid` 与 `iden_type` 识别歌手行并映射 `SourceArtist` |
| 收藏专辑 | ✅ 只读 | `user.subscribedAlbums` · 能力 `user.subscribedAlbums` · 使用 `appid=1005` 凭证从 `/v7/get_all_list` 混合快照中筛选 `type=2`、`source=2` 或带 `musiclib_id` 的专辑行，返回的 `id` 可直接打开 `album.detail` |
| 用户动态 | ❌ 未声明 | 不声明 `user.events` · 酷狗只有刷歌动态流，没有稳定的「我的动态」公开接口 · 调用返回明确不支持错误，不返回空数组占位 |
| 用户歌单 · 歌曲收藏 | ✅ 读写 | `playlist.user` 读取当前账号云歌单（ID `800000000 + listid`）· `playlist.likedIds` 读取「我喜欢」· `like.set` 收藏 / 取消收藏 · 歌单写操作使用登录态云接口，失败明确报错 |
| 取关 · Wiki | ❌ 未实现 | 不提供关注 / 取关写操作与 Wiki · 不写入 `@capabilities` |
| 无损 / 高品质取流 | ❌ 未承诺 | 按优先级请求并降级，实际音质以接口返回为准 |

- 当前源码：[`plugins/kugou/plugin.js`](plugins/kugou/plugin.js)。
- `@capabilities`：`search, track, stream, lyric, playlist, recommend, recommend.daily, recommend.public, fm.public, chart, artist, album, mv, auth, auth.cookie, auth.qr, podcast, user, user.follows, user.followers, user.subscribedArtists, user.subscribedAlbums`。
- 插件使用日历版本号：日期格式 `YYYY.MM.DD` 与带序号格式 `YYYY.MM.DD.N`；带 `.N` 的版本在 GitHub Release 上标记 Pre-release，宿主按 Release 的 Pre-release 标记读取对应版本。

## 安装

- 应用内「设置 → 插件管理」或插件页「官方插件」一键安装 / 更新：宿主从本仓库最新 Release 下载 `kugou.js` 并比较 `@version`。
- 手动安装地址：<https://github.com/ciaotanjiajun/Music-Plugin-Kugou/releases/latest/download/kugou.js>
- 手动下载或本地附件文件名统一为 `kugou.js`，与 GitHub Release 资产同名；可在插件页「＋」里「从地址导入」或「从文件导入」该 `kugou.js`。
- 导入后落盘在宿主数据目录 `<数据根>/plugins/kugou/`：`plugin.js` | `manifest.json` | `state.json`（`plugin.js` 为宿主内部落盘名，`kugou.js` 为下载 / 附件文件名）。

## 插件协议

- 单文件 UTF-8 JavaScript · 头部 JSDoc 声明 `@id kugou`、`@name 酷狗音乐`、`@version`、`@author`、`@description 酷狗音乐在线源`、`@capabilities`、`@updateUrl`。
- 导出 `module.exports = { dispatch(method, params) }`。
- 已实现方法：`handshake` · `shutdown` · `search.tracks` / `search.artists` / `search.albums` / `search.playlists` / `search.podcastShows` · `track.detail` · `stream.resolve` · `lyric.get` · `playlist.get` / `playlist.tracks` / `playlist.hot` / `playlist.user` / `playlist.likedIds` / `playlist.create` / `playlist.subscribe` / `playlist.update` / `playlist.delete` / `playlist.reorder` · `recommend.playlists` / `recommend.daily` / `recommend.fm` · `fm.trash` · `podcast.recommend` / `podcast.episodes` / `podcast.detail` / `podcast.subscribed` / `podcast.recentVoices` · `charts.list` · `artist.detail` / `artist.songs` · `album.detail` · `mv.detail` · `comments.get` · `auth.state` / `auth.account` / `auth.cookie.help` / `auth.cookie.export` / `auth.login.cookie` / `auth.qr.create` / `auth.qr.poll` / `auth.logout` · `user.detail` / `user.level` / `user.follows` / `user.followers` / `user.subscribedArtists` / `user.subscribedAlbums` · `like.set` · `user.events` 返回明确不支持错误。
- `search.users` 返回明确不支持提示，不返回空分页伪装成功；`comments.add` / `comments.delete` 返回可读只读错误。
- **曲目索引**：`Track.id` 使用酷狗 `album_audio_id`；`state.tracks` 保存完整映射，`state.trackIndex` 保存最小检索映射 `id → "hash|durationMs"`。`stream.resolve` / `lyric.get` / `track.detail` / `comments.get` 在索引缺失时按歌曲 ID 自动反查并重建索引；重建失败时在错误或 `lyric.get` 的 `message` 中返回诊断原因。
- **`stream.resolve`**：入参 `{ ids, br }`，返回 `{ "<id>": { url, headers } }`；按请求音质从高到低尝试，全部失败抛出可读错误，部分失败保留成功项。
- **听书 · 播客方法**：`search.podcastShows` 入参 `{ q, limit, offset }`，经酷狗听书公开搜索与节目详情聚合返回 `{ items, total, limit, offset, hasMore }`，节目字段含 `id` / `name` / `coverUrl` / `description` / `showId` / `showName` / `author` / `sourceId`；`podcast.recommend` 入参 `{ limit }` 返回可播放分集；`podcast.episodes` 入参 `{ showId, showName, limit, offset, asc }`，支持升序与降序分页，分集字段含 `showId` / `showName` / `coverUrl` / `durationMs` / `author` / `sourceId` / `song`，`song` 使用 `album_audio_id` 并复用现有取流、曲目索引与播放队列；`podcast.detail` 入参 `{ showId }` 返回节目详情。`podcast.subscribed` / `podcast.recentVoices` 未登录时提示先登录，已登录时返回明确的暂不支持错误。
- **听书取流诊断**：听书推荐、搜索、节目详情与分集使用酷狗公开长音频网关的标准 Android 公共参数，不内置账号或密钥；请求自动复用现有 Cookie / 扫码登录态。章节 `hash` / `hash_320` 与时长写入 `state.tracks` / `state.trackIndex`，经 `getSongInfo.php` 取流，免费章节返回直链与 `stream.resolve` 请求头，付费或 VIP 章节返回「需要付费 / 会员权益」等可读错误，不绕过限制。日志只记录公开曲目 ID 与错误摘要，不记录 Cookie 或完整请求签名。
- **`lyric.get`**：入参 `{ id, withRomaji }`，返回 `{ lrc, translated, romaji, yrc, ytlrc, yromalrc, message }`；`yrc` 每行 `[行开始毫秒,行时长毫秒](字开始毫秒,字时长毫秒,0)字…`；没有逐字歌词时 `yrc` / `ytlrc` / `yromalrc` 返回空字符串，由宿主回退按行线性进度；KRC 失败回退 LRC 时 `message` 写明原因。
- **`recommend.fm` / `fm.trash`**：公开推荐流每次返回 10 首，按轮换页推进并排除最近与本地不喜欢的曲目；`fm.trash` 仅写入本机状态。
- **`comments.get`**：入参 `{ id, limit, offset }`，返回 `{ hot, items, total }`；只读。
- **`mv.detail`**：入参 `{ id }`，返回 `SourceMv` 结构；`id` 来自搜索或榜单结果映射的 `mvId`。
- **账号**：`auth.cookie.help` 返回 `{ mode: "single", fields: ["KuGoo"], summary, steps, placeholder }`；`auth.login.cookie` 接受 KuGoo 完整值、KuGoo 内层键值串或整串 Cookie，缺字段时明确提示缺少 `KugooID` 或 `t`；正确解析 KuGoo 中 `a_id`，无 `a_id` 按网页端 `1005` 校验，请求与响应 `a_id` 不一致时拒绝保存；`auth.cookie.export` 已登录返回 `{ cookie }`，未登录报「当前未登录，无法导出 Cookie」；`auth.qr.create` 返回 `{ key, url, qrcodeImg }`，`url` 严格使用官方 `https://h5.kugou.com/apps/loginQRCode/html/index.html?appid=1005&qrcode=<key>`，创建请求、`qrcode_txt`、轮询、设备参数与保存的 `auth.appid` 全部统一为 `1005`，创建时的设备参数与 Set-Cookie 按 `key` 保存并在 `auth.qr.poll` 全量复用；会话丢失返回 `expired`；轮询状态映射 `0` 过期、`1` 等待扫码、`2` / `3` 待确认、`4` 授权成功、其他值 `failed` 并携带 `rawStatus` / `errorCode`；状态 `4` 返回账号并保存完整登录态，`validateAuth` 失败时在主程序返回结果中保留具体原因与错误码，不吞掉；成功后再用同一二维码与设备会话以 `appid=3116` 轮询一次尝试保存概念版 token 到 `state.auth.appTokens["3116"]`，失败仅记录状态与错误码、不影响 `1005` 登录；Cookie 与扫码登录都经 `autologin` 校验后写入 `state.json`；校验同时读取响应头 `Set-Cookie` 与响应体，兼容 `kg_auth` JSONP、普通 JSON、`document.cookie` 加 `error_code` 与空响应体加 `Set-Cookie`，用户字段支持顶层与 `data` 内层及 `KugooID` / `KugooId` / `kugoo_id` / `userid` / `uid` / `UserName`，token 支持 `t` / `token` 与 KuGoo 内层 `t`；保存时按 appid 记录到 `state.auth.appTokens` 并统一规范化为 `KuGoo=...`；`validateAuth` 将服务端明确凭证失效归为 `auth_invalid`（错误码非 0 提示 token 无效并附原始错误码），网络失败、HTTP 非 2xx、空白响应、缺少凭证与响应 appid 不一致分别返回非 `auth_invalid` 错误码；`auth.account` 只在 `auth_invalid` 时 `clearAuth`，网络 / 参数 / 响应异常保留本地登录态；`auth.logout` 清理插件内 Cookie / token；日志只记录字段名与错误码。`auth.account` 在 `autologin` 返回空回调时回退调用 `/v3/get_my_info` 校验 token，保留 `auth_invalid` / `auth_network` / `auth_response` 分类且不误清登录态；Cookie 登录遇到同一用户的其他 appid 凭证时合并保留，不跨 appid 混用 token。
- **歌单写入方法**：仅支持当前登录账号云歌单；`playlist.user` 通过 `POST /v7/get_all_list`（`x-router: cloudlist.service.kugou.com`，`appid=1005` 签名）读取账号歌单，请求体为 `{ userid, token, total_ver: 979, type: 2, page, pagesize: 100 }`，查询参数带 `plat=1`、`userid`、`token`，兼容 `data.info` / `data.lists` 及嵌套结构，分页在缺失或 `0` 总数时继续按页大小翻页并去重，已知总数但单页返回行数少于页大小时也会继续翻页直到凑齐总数；返回账号自建 / 收藏歌单与「我喜欢」，ID 使用 `800000000 + listid`，明确类型为自建 `0` / 收藏歌单 `1` 的行不被专辑判定误过滤，空歌单也保留，专辑收藏由 `user.subscribedAlbums` 单独读取；`subscribed` 仅在 `list_type=1` 且非账号系统歌单（`is_def=1/2`）时为 `true`，账号系统歌单「我喜欢」（`is_def=2`）保持名称「我喜欢」与 `subscribed=false`，由主程序「我喜欢的」页签读取，不进入「创建的歌单」和「收藏的歌单」；「默认收藏」（`is_def=1`）是账号自有系统歌单，`subscribed=false`，按酷狗自建 / 自有歌单语义保留在自有列表，不冒充收藏歌单；`playlist.create` 调用 `/cloudlist.service/v5/add_list` 并返回编码后的新歌单 ID；`playlist.update` 调用 `/cloudlist.service/v4/modify_list`（`enckey` + `encstr` 加密 token），支持名称与简介；`playlist.delete` / `playlist.subscribe` 调用 `/cloudlist.service/v3/delete_list` 删除自建或取消收藏；`playlist.tracks` 添加调用 `/cloudlist.service/v6/add_song`、移除调用 `/cloudlist.service/v4/delete_songs`（按曲目映射 `fileid`）；`playlist.reorder` 调用 `/cloudlist.service/v3/modify_song_sort`，以 `{ "<fileid>": <sort> }` 写入 1 起始顺序；`like.set` 读取并写入「我喜欢」歌单；`playlist.get` 对自建 / 私有与「默认收藏」按真实 `type` 调用 `POST /v4/get_list_all_file_v3`（`x-router: cloudlist.service.kugou.com`，请求体含 `listid`、`userid`、`type`、`page`、`pagesize`、`area_code: 1`、`allplatform: 1`、`show_cover: 1`、`token`）；收藏歌单优先用源歌单 `list_create_gid`（其次 `global_collection_id`）调用 `get_other_list_file_nofilt`，缺失或返回 0 首时用 `specialid` / `global_specialid` / `musiclib_id` / `from_listid` / `list_create_listid` 走公开 `special/info` + `special/song`，最后以云歌单 `type=1` 兜底；「我喜欢」只走专用喜欢歌曲接口，不混用普通云歌单或公开 special；ID 解析补全 `listid`、`global_collection_id`、`list_create_gid`、`global_specialid` / `specialid`，缺少 `listid` 但保留 gid / specialid 的有效歌单不跳过；分页按服务端原始消费行数推进并去重，支持页内重复、跨页重叠与已知总数短页续拉；错误信息带上歌单名、宿主 ID、listid 与每条回退路径的失败原因，部分坏数据保留有效曲目并记录警告，空歌单与接口失败可区分；`playlist.get` 与 `playlist.likedIds` 读取「我喜欢」时若歌单标注有曲目但接口返回 0 首、接口报错或返回行全部无法解析，均抛明确错误，不返回 0 首或空数组伪装成功，仅在歌单确实为空且接口确认 0 首时返回空列表；接口失败、未登录、Cookie 失效、曲目缺少 `fileid` 或目标不存在均抛明确错误，不返回假成功或空结果，日志不输出 Cookie / token / 签名。
- **验证记录**：2026.12.24.13 使用真实登录账号完成只读与临时写入验收：账号资料 `/v3/get_my_info` 返回真实昵称、空签名 / 空生日、`province=广东`、`city=中山市`、`duration=0`、`follows=0`、`fans=1`，映射为 `province=440000`、`city=442000`、`listenSongs=0`、`follows=0`、`followeds=1`；`/playhistory/v1/get_songs` 成功返回空列表，`/v2/get_grade_info` 返回 `p_grade=0`、`p_current_point=0`、`p_next_grade_point=300`，`user.level` 返回 `level=0`、`listenSongs=0`、`nextPlayCount=300`，确认等级 0、听歌量 0、最近在听为空是该账号服务端真实数据而非接口失败被默认值掩盖；`auth.account` 在 `appid=1005` 的 `autologin` 返回空回调时回退资料接口校验成功并保持登录态。真实账号当前服务端歌单为「默认收藏」0 首与「我喜欢」0 首（`subscribed=false`），无历史自建 / 收藏歌单；已通过真实临时操作验证新建歌单立即出现在 `playlist.user` 且原有歌单保留、空歌单 0 首、添加两首曲目后顺序与数量正确、改名 / 重新排序 / 移除 / 删除生效并恢复原列表；收藏公开歌单（45 首）后 `playlist.get` 成功打开并返回全部 45 首，取消收藏后清理；`like.set` 收藏与取消后 `playlist.likedIds` 及「我喜欢」详情同步变化并恢复为空。真实只读巡检覆盖搜索（歌曲 / 歌手 / 专辑 / 歌单 / 播客，含翻页与 `hasMore`）、曲目详情、免费曲目取流与付费曲目权益提示、歌词、评论、推荐 / 每日推荐 / FM、榜单（`TOP500` 500 首）、热门歌单、公开歌单与榜单 `playlist.get` / `playlist.tracks`、歌手详情与歌曲、专辑详情与曲目、MV 详情、关注 / 粉丝、收藏歌手 / 收藏专辑、账号资料 / 等级；`search.playlists` 真实返回 114 条，`search.users`、`user.events`、`podcast.subscribed`、`podcast.recentVoices` 返回明确不支持错误；本地模拟测试全部通过，覆盖资料 / 最近播放 / 等级失败不伪装默认值、`1005` / `3116` 等级签名与 token 携带、缺少 `1005` 凭证提示 `auth_appid_mismatch` 且不清登录态、中文省市区划代码映射、歌单归类 `is_def=1/2` 与 `listType=0/1` 组合、「我喜欢」不出现在创建 / 收藏列表、按类型分链路取曲目、分页去重与短页续拉、部分坏数据与全坏 / 接口失败区分、错误信息包含歌单名与路径原因、收藏歌手 / 专辑 ID 可直接打开 `artist.detail` / `album.detail` 及接口失败明确报错；脚本为本地验证工具，不随仓库发布。
- **`user.detail`**：入参 `{ uid, limit }`，返回 `{ userId, nickname, avatarUrl, signature, follows, followeds, listenSongs, birthdayMs, province, city, recentSongs }`；未登录或缺少 `appid=1005` 凭证时抛明确错误（`auth_appid_mismatch`），不清除本地登录态；已登录读取 `/v3/get_my_info` 与 `/playhistory/v1/get_songs`，任一接口失败或结构异常直接抛错，不再用缓存兜底或默认值伪装；昵称、头像、签名、生日取真实字段，省 / 市中文名称映射为 6 位行政区划代码，`listenSongs` 按真实听歌量 / 时长字段解析；`follows` / `followeds` 优先取关注 / 粉丝快照真实总数，快照失败才记录日志并沿用资料接口字段；最近播放默认最多 30 首，映射为现有酷狗曲目 DTO，按歌曲 ID 去重并保持最近顺序，只有接口成功且确实无记录时返回空数组。
- **`user.level`**：入参 `{}`，返回 `{ level, progress, listenSongs, nextPlayCount }`；未登录抛明确错误；按当前凭证 `appid` 选择匹配的等级接口签名（`1005` 标准版 / `3116` 概念版），RSA 请求体携带 `userid` 与 `token`，不混用不同 appid 凭证；接口失败直接抛明确错误，不返回伪造的 `Lv.0` 或 `0`；`level` 取 `p_grade`，`progress` 按当前等级点数区间计算并截断到 0–1，`listenSongs` 优先取真实听歌字段或 `p_current_point`，`nextPlayCount` 取真实下一级所需点数或 `p_next_grade_point`。
- **`user.follows` / `user.followers` / `user.subscribedArtists` / `user.subscribedAlbums`**：入参 `{ uid, limit, offset }` 或 `{ limit, offset }`，返回 `SourceUserInfo` / `SourceArtist` / `SourceAlbum` 数组；关注接口 `/v4/follow_list` 返回用户与歌手混合快照，按 `singerid` 与 `iden_type` 分流，用户行映射 `user.follows`，歌手行映射 `user.subscribedArtists`，返回的 `id` 可直接打开 `artist.detail` / `artist.songs`；粉丝接口 `/v2/fans_list` 返回完整快照；收藏专辑从 `/v7/get_all_list` 的 `type=2` 混合快照筛选 `source=2` 或带 `musiclib_id` 的行，返回的 `id` 可直接打开 `album.detail`；关注 / 粉丝 / 关注歌手优先使用已保存的 `appid=3116` 概念版凭证（概念签名 / RSA），未取得时使用当前 `appid=1005` 标准凭证与标准签名调用同接口；收藏专辑固定要求 `appid=1005` 凭证，禁止拿其他 appid token 调用；均只支持当前登录账号，`uid` 非当前账号抛明确错误，上游快照按 `limit` / `offset` 本地切片；未登录、凭证 appid 不匹配、Cookie 失效、接口失败或结构异常抛明确错误并给出真实错误码与诊断，只有接口成功且确实为空才返回 `[]`；缺失计数字段填 0，不伪造；`20017` / `20018` 仅在请求 appid 与凭证 appid 一致时提示登录失效，否则明确说明 appid 不一致且不清除本地登录态。
- **`user.events`**：酷狗未提供稳定的「我的动态」公开接口，`/youth/v3/user/get_dynamic` 是刷歌动态流，不能冒充用户动态；不声明 `user.events` 能力，调用时返回明确不支持错误，禁止用空数组占位。
- 完整协议与宿主 API 见主程序仓库 [`docs/PLUGIN_PROTOCOL.md`](https://github.com/ciaotanjiajun/Music/blob/main/docs/PLUGIN_PROTOCOL.md)。

## 发布与 CI

推送 `main` 触发 GitHub Actions「Publish KuGou plugin」自动发布，产物 `kugou.js` 与 `plugins/kugou/plugin.js` 完全一致，附 SHA-256。

- 当前 `main` 版本：`2026.12.24.13`（Tag `kugou-v2026.12.24.13`，Pre-release）。
- 版本日期取实际发布当天；同一天多个版本只递增末尾序号，不写未来日期。
- 已安装误发版本 `2026.12.25` 的设备无法自动降级，请手动卸载后重装修正版本（当前 `2026.12.24.13`）。

| `@version` 格式 | Tag | Release 标记 |
|---|---|---|
| `YYYY.MM.DD` | `kugou-vYYYY.MM.DD` | 未标记 Pre-release |
| `YYYY.MM.DD.N` | `kugou-vYYYY.MM.DD.N` | Pre-release |

- 工作流校验 `@version` 格式；带 `.N` 的版本自动标记 `prerelease=true`。
- 已发布版本不可覆盖：同一 tag 下 `kugou.js` 摘要不一致时工作流失败，需递增 `@version`；标记为 Pre-release 的版本允许在同一版本内修正并更新资产与说明。
- 宿主按 Release 的 Pre-release 标记读取版本，分别保留带 `.N` 的 Pre-release 与日期格式版本。

## 已知限制

1. **索引自动重建**：`state.tracks` 上限 400 条，`state.trackIndex` 上限 3000 条；索引缺失时按歌曲 ID 自动反查并重建，若公开接口未返回可用音源标识则需重新搜索该歌曲。听书分集同样写入最小索引 `id → "hash|durationMs"`，冷启动后无需完整曲目缓存即可取流。
2. **取流音质**：使用酷狗公开网页 / 移动网页接口，实际音质以接口返回为准；付费、VIP 或版权受限曲目与听书章节返回可读错误，不绕过限制。
3. **账号能力**：支持 Cookie 与扫码登录；手机号 / 短信登录需要额外加密与风控校验，未实现且未声明，调用时返回明确提示。账号级听书订阅与最近收听未实现：公开长音频接口可匿名读取推荐、搜索、专辑详情与分集，但账号级听书历史 / 收藏只出现在酷狗官方 IoT SDK `UltimateLongAudioApi` 的相对路径映射中，文档明确实际域名、签名和公共参数由 SDK 统一追加；公开网关尝试 `/longaudio/play/history/*` 返回 404，`favorite/album/list` 返回 502，无法稳定访问。因此 `podcast.subscribed` / `podcast.recentVoices` 不伪造数据，已登录时返回明确暂不支持错误。
4. **歌单写入范围**：歌单写入仅支持当前登录酷狗账号的云歌单；云歌单 ID 使用 `800000000 + listid`，`playlist.update` / `playlist.reorder` 仅支持自建歌单，系统歌单不可编辑 / 删除；收藏歌单可取消收藏，公共歌单可通过 `playlist.subscribe` 收藏 / 取消收藏；`like.set` 与 `playlist.likedIds` 读写「我喜欢」。`playlist.user` 中 `subscribed=true` 仅表示真正收藏 / 订阅的他人歌单，`is_def=1`「默认收藏」与 `is_def=2`「我喜欢」均为 `subscribed=false` 的账号系统歌单；「我喜欢」由主程序「我喜欢的」页签读取，不进入创建 / 收藏列表，`playlist.get` / `playlist.likedIds` 读取失败或接口异常返回明确错误，不伪装成 0 首成功。接口失败、Cookie 失效、缺少 `fileid` 或歌单不存在时返回明确错误，不返回假成功；宿主 `playlist` 能力为粗粒度开关，写操作入口在登录后可用。收藏专辑只读能力由 `user.subscribedAlbums` 提供。
5. **评论只读**：`comments.get` 仅支持读取公开评论；发布、删除评论未实现且未声明 `comment` 能力。
6. **FM / 每日推荐非账号个性化**：`recommend.fm` 来自公开首页与热门歌单预览歌曲，`recommend.daily` 来自公开首页；`fm.trash` 仅写入本机状态，不同步酷狗账号。
7. **MV 范围**：仅搜索 / 榜单结果带 `mvId` 时可播放；受版权、地区或付费限制时返回可读错误。
8. **榜单与歌单 ID**：公开歌单 ID 使用 `specialid`；当前账号云歌单 ID 使用 `800000000 + listid`；榜单歌单 ID 使用 `900000000 + rankid`。
9. **搜索范围**：`search.tracks` / `search.artists` / `search.albums` 使用酷狗移动端 v3 搜索接口，`search.playlists` 使用 `mobiles.kugou.com/api/v3/search/special`；歌曲单页最多 30 条，接口返回 `total` 并据此计算 `hasMore`；歌手接口固定返回相关度靠前的有限候选且不提供真实分页，插件按实际返回数量计算 `total` 与 `hasMore`；专辑接口 `total` 上限 500，插件以上游页大小 20（500 的约数）分页以覆盖尾页；接口 `status != 1` 或 `errcode != 0` 时抛出含原始错误码与原因的明确错误；`search.users` 未提供稳定公开用户搜索接口，调用返回明确不支持提示。
10. **未实现范围**：关注 / 取关写操作、用户动态、Wiki、搜索用户、账号听书订阅与最近收听未实现且未声明对应细项能力；账号资料、等级、最近在听、关注用户、粉丝、关注歌手与收藏专辑已实现并声明对应 `user` 细项能力；用户云歌单、喜欢列表与歌单写操作已实现；公开歌单搜索、听书 / 播客推荐、搜索、分集与详情已实现并声明对应能力。
11. **听书接口兼容性**：听书推荐、搜索、节目详情与分集来自酷狗公开长音频网关；接口可能随官方调整变更，异常时返回可读错误，不伪造数据。VIP / 付费听书取流依赖现有登录态与 `getSongInfo.php` 返回，不绕过付费或 DRM 限制。
12. **接口兼容性**：酷狗公开接口可能随官方调整变更，异常时返回可读错误，不伪造数据。
13. **账号资料与等级**：`user.detail` 依赖 `appid=1005` 凭证；缺少时抛 `auth_appid_mismatch` 且不清理本地登录态；资料、最近播放接口失败或结构异常直接抛出明确错误，不用默认值或缓存伪装；中文省 / 市名称映射为 6 位行政区划代码；`follows` / `followeds` 优先读取真实关系接口快照；只有接口成功且确实无数据时最近播放才返回空数组。`user.level` 按当前凭证 `appid` 选择匹配的 `1005` 标准版或 `3116` 概念版签名并携带 token，失败直接抛错；按真实 `p_grade`、`p_current_point`、`p_next_grade_point` 返回等级、听歌点与下一等级所需点数，不返回伪造的 `Lv.0` 或 `0`；不返回伪造的 `eventCount`，宿主按能力隐藏动态入口。
14. **账号关系接口与 appid 凭证**：酷狗 token 按 appid 绑定，插件把凭证保存在 `state.auth.appTokens`（主登录 `1005`，可选概念版 `3116`）。扫码登录全程 `1005`，授权后再用同一二维码尝试获取 `3116` 凭证；若上游未返回 `3116` 凭证，关注 / 粉丝 / 关注歌手自动使用 `1005` 标准身份与签名调用同接口，绝不拿 `1005` token 调 `3116`；收藏专辑固定要求 `1005` 凭证。Cookie 登录缺少 `a_id` 时按网页端 `1005` 处理；同用户登录合并保留其他 appid 的隔离 token；凭证 appid 与接口不匹配时返回真实错误码和诊断，不清理本地登录态。关注与粉丝列表来自账号网关完整快照，本地按 `limit` / `offset` 切片；`/v4/follow_list` 混合返回用户与歌手行，插件按 `singerid` 与 `iden_type` 分流；未登录、凭证失效、接口失败或结构异常一律抛明确错误，不返回空数组假装无数据；缺失计数字段填 0。日志不打印完整 Cookie、token 或签名。真实登录账号已完成资料、等级、最近播放、歌单与关系接口验收，临时写操作均已清理恢复。
15. **宿主适配**：宿主已支持 `auth.cookie.help` / `auth.cookie.export`、`recommend.daily`、`fm.public`、`user` 能力、`user.follows` / `user.followers` / `user.subscribedArtists` / `user.subscribedAlbums` 与播客页模型；旧宿主若未消费新方法，仍可直接粘贴 KuGoo 值或整串 Cookie 登录。

## 免责声明

1. **用途限制**：本仓库及插件仅供技术研究学习及交流使用，严禁商业用途或非法牟利。
2. **商标与版权**：文中「酷狗音乐」等商标及产品名称的权利归其合法所有者所有。
3. **第三方实现**：本插件为第三方个人学习实现，与酷狗音乐官方无任何隶属关系，也未获官方授权或认可；不内置账号、私有密钥或绕过付费 / 会员 / 版权限制的逻辑；接口可能随时变更，不保证持续兼容。
4. **账号与凭证**：Cookie / token 仅保存在用户本机宿主数据目录的 `state.json`；插件不收集、不上传、不写入日志。
5. **版权合规**：请遵守当地法律法规及酷狗音乐服务条款，不要访问或传播侵权内容，不要绕过付费、会员或版权限制。