# Blenderクラウド素材制作（試験基盤）

hitokari の既存ゲームは2D。採用済みアニマ原画、ゲームコード、セーブ、GitHub Pagesは変更しない。初回は汎用の関節付き試験モデルを生成する。正式原画からの再現、柔らかい変形ウェイト、個別32モーション、実機性能は別工程。

## iPhoneから実行

1. [Actions](https://github.com/kamamon/hitokari/actions/workflows/blender-assets.yml) → Blender asset pipeline → Run workflow。
2. job は demo（初期値）。Run workflow を押す。
3. 完了した run の Artifacts から blender-asset-demo を取得。
4. preview.png と sprite-sheet.png を確認。model.glb はモデルビューアで、model.blend はBlenderで編集する。

手動実行ボタンはワークフローがデフォルトブランチに存在する場合に利用できる。PRの変更時とmainへの反映時も実行する。初回実行ではUbuntuにBlenderをインストールし、CPUでレンダリングする。

## 指示方法

ChatGPT / Claude に制作依頼を伝える → tools/blender/jobs/ にJSONを追加し、必要に応じ build.py を改修 → PRを作成 → Actionsで検証 → 採用判断。

現状JSONのパラメータは名前・色・解像度のみ。任意の文章からモデルを自動生成するAIではなく、形状変更・独自骨格・実アニマ専用動作にはPythonコード追加が必要。job にJSONのファイル名（拡張子なし）を指定する。PRとpushの既定ジョブはdemo。別ジョブは手動実行する。

## 出力

- model.blend: 編集可能なモデル
- model.glb: スキン付きモデル、idle/walk/attackの3クリップ
- frames/: 透過PNG、各動作4枚
- sprite-sheet.png: 横4コマ×縦3動作（idle、walk、attack）
- preview.png: 待機姿勢
- manifest.json、validation.json: 仕様・自動検証結果

GLBのヘッダ、メッシュ、スキン、骨格、クリップ名とPNGの透明性・変化を検証。アート品質は人の確認が必要。生成物は14日間のActions artifactのみ。GitHub Pagesやゲームのmon/・data/へは自動上書きしない。採用後に必要な透過スプライト・レジストリを既存エンジンの仕様に合わせて別PRで追加する。

## ローカル実行（Blender・Pillowが導入済みの場合）

```sh
blender --background --factory-startup --python-exit-code 1 --python tools/blender/build.py -- tools/blender/jobs/demo.json ./blender-output
python3 tools/blender/verify.py ./blender-output
```

GitHubホストの標準Linuxランナーで実行する。外部生成AI APIや秘密鍵は不要。公開リポジトリでは制作指示・コード・成果物も公開されることに注意。追加料金・実行制限はGitHub契約に従う。
