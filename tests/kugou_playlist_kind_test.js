// 酷狗插件歌单语义 kind 离线回归测试。
// 运行：node tests/kugou_playlist_kind_test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const pluginPath = path.join(__dirname, '..', 'plugins', 'kugou', 'plugin.js');
const source = fs.readFileSync(pluginPath, 'utf8');
const headerVersion = (source.match(/@version\s+([^\s*]+)/) || [])[1];

global.musicHost = {
  state: {},
  platform: 'windows',
  appVersion: '2026.12.25',
  async request() { throw new Error('unexpected network request'); },
  saveState() {},
  log() {},
};

// 把内部纯函数挂到测试导出上，不改变插件正常对外 dispatch 接口。
const instrumented = source.replace(
  'module.exports = { dispatch };',
  'module.exports = { dispatch, __test: { mapCloudPlaylistDto } };',
);
assert.notStrictEqual(instrumented, source, 'failed to instrument plugin exports');
const mod = { exports: {} };
new Function('module', 'exports', instrumented)(mod, mod.exports);
const plugin = mod.exports;
const mapCloudPlaylistDto = plugin.__test.mapCloudPlaylistDto;

(async () => {
  let passed = 0;
  const ok = (name) => { passed++; console.log('PASS', name); };

  {
    assert.strictEqual(headerVersion, '2026.12.25.1');
    const hs = await plugin.dispatch('handshake', {});
    assert.strictEqual(hs.version, '2026.12.25.1');
    ok('header and handshake version are 2026.12.25.1');
  }

  {
    const creds = { nickname: '测试账号' };
    const liked = mapCloudPlaylistDto(
      { listid: 2, is_def: 2, type: 0, name: '我喜欢', count: 4 }, creds);
    const def = mapCloudPlaylistDto(
      { listid: 1, is_def: 1, type: 0, name: '默认收藏', count: 2 }, creds);
    const collected = mapCloudPlaylistDto(
      { listid: 123, type: 1, name: '收藏的他人歌单', count: 5, list_create_userid: 99 }, creds);
    const created = mapCloudPlaylistDto(
      { listid: 456, type: 0, name: '我的自建歌单', count: 3, list_create_userid: 7 }, creds);

    assert.strictEqual(liked.kind, 'liked');
    assert.strictEqual(liked.subscribed, false);
    assert.strictEqual(def.kind, 'systemDefault');
    assert.strictEqual(def.subscribed, false);
    assert.strictEqual(collected.kind, 'collected');
    assert.strictEqual(collected.subscribed, true);
    assert.strictEqual(created.kind, 'created');
    assert.strictEqual(created.subscribed, false);
    ok('mapCloudPlaylistDto emits canonical kind for liked/systemDefault/collected/created');
  }

  {
    // 上游把系统歌单的 type 错标成 1，也不能把「我喜欢」/「默认收藏」归成收藏歌单。
    const creds = { nickname: '测试账号' };
    const liked = mapCloudPlaylistDto(
      { listid: 2, is_def: 2, type: 1, name: '我喜欢', count: 1 }, creds);
    const def = mapCloudPlaylistDto(
      { listid: 1, is_def: 1, type: 1, name: '默认收藏', count: 1 }, creds);
    assert.strictEqual(liked.kind, 'liked');
    assert.strictEqual(liked.subscribed, false);
    assert.strictEqual(def.kind, 'systemDefault');
    assert.strictEqual(def.subscribed, false);
    ok('system playlists stay out of collected even when upstream type is wrong');
  }

  console.log('SUMMARY: passed=' + passed + ', failed=0');
})().catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
});