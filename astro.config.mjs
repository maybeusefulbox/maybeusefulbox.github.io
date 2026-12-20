// @ts-check
import { defineConfig } from 'astro/config';
// サイトマップ（全ページの一覧 sitemap-index.xml）を自動で作る。Search Console に登録して、Google にページを知らせる
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // 公開先のドメイン（サイトマップや絶対URLの生成に使われる）
  site: 'https://maybeusefulbox.github.io',
  // リポジトリ名を「ユーザー名.github.io」にすると、サイトはドメイン直下（/）に置かれる。
  // 別の名前のリポジトリで公開するときは '/リポジトリ名/' に変える。
  base: '/',
  // filter：サイトマップに載せないページ。公開前チェック中のページ（/shorts/・/jikkyo/）を外している。
  // 本公開のときは、filter ごと消して sitemap() に戻す
  integrations: [sitemap({ filter: (page) => !page.includes('/shorts/') && !page.includes('/jikkyo/') })],
  // 移動・廃止したページ。古い URL を開いた人を新しいページへ自動で案内する
  redirects: {
    // グロッシーバッジ素材（配布終了）→ メダル風アイコンメーカー
    '/badges': '/badges/maker/',
  },
});
