# プラとモコの遊んでもらって作品を直す講座

操作説明のある版とない版を比べ、行動の観察から、一つずつ改善する方法を学びます。

- [機能ガイドと各単元の練習](docs/index.html)
- [紙芝居作品の SB3](docs/work/playtesting-4.0.sb3)
- [読み進め方の検証](verification/reader-pacing.json)

## 再生

[TurboWarp Plus Editor](https://kubohiroya.github.io/turbowarp-plus-editor/editor.html?lang=ja) で SB3 を開き、拡張の内容を確認して有効にします。ステージが閉じている場合は、実行画面の表示メニューから「引出しで表示」を選びます。 緑の旗を押すと単元メニューが開きます。▼が点滅している間はステージのどこでもクリックするかSpaceを押して、文章やセリフを一つずつ進めます。A・Bのボタンで確認問題に答えます。
Guide が出たら案内された検索欄をクリックします。案内を省略するには、ステージの余白をクリックして X を押します。

ステージをクリックして G で星を出します。H を押すと案内が数秒間出ます。押すキーは案内を見せる係だけが把握して始めます。

## 再生成

Node.js 24 以上を使用します。紙芝居 App v4.0.22 の SB3 を GitHub Release から取得し、サイズとハッシュを検証します。SB3 を保存し直すときは、先に元のファイルを保管してください。

```sh
npm ci --ignore-scripts
npm run prepare:app
npm run build
npm run preview
```

章の原稿は [story/lesson.ts](story/lesson.ts) にあります。紙芝居の YAML と SVG はビルドで生成します。本文や練習を変更したときは [ガイド](docs/index.html) にも反映します。

ライセンスと素材の出所は [NOTICE.md](NOTICE.md) を参照してください。
