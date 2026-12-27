# Bipolar Q-Log

双極症のセルフモニタリングを想定した、日本語・英語の記録アプリです。架空の8週間の記録を使って、質問の選択から振り返り、診察用レポートの作成までを試せます。

**架空データ専用のデモです。実際の健康情報や個人情報は入力しないでください。** 診断・治療・予防や緊急対応を目的としたサービスではありません。医療機関への送信や見守りの機能はありません。

## 試し方

[docs/index.html](docs/index.html) をダウンロードして、ブラウザーで開いてください。アプリの起動にサーバーやアカウントは不要です。外部の出典やリンクを開く際はインターネット接続が必要です。

1. **今日** で睡眠や気分のサンプルを確認し、架空の回答を入力します。
2. **質問** で260問から記録する項目を選んだり、自分で質問を作ったりできます。評価尺度の回答や予定もここで設定します。
3. **振り返り** で日々のグラフを比較し、評価尺度別の得点の推移を確認します。相談先の案内もここにあります。
4. **レポート** で期間と掲載項目を選び、プレビューを確認してからPDFに保存するか印刷します。

初期画面を変えるには、ブラウザーで開いたURLの末尾に `?demo=empty`（空のデモ）、`?lang=en`（英語）、`?view=review`（振り返り）、`?view=report`（レポート）を付けます。

## データの扱い

- 入力した回答、メモ、予定はページのメモリで処理します。アプリから回答をサーバーへ送る機能はなく、再読み込みすると初期状態に戻ります。
- 要約版では日々の自由記述本文と任意の詳細は省き、詳細版では選択した項目の内容を掲載します。掲載を選択した相談メモは両方の版に入ります。
- PDFは画像形式です。印刷物や保存したPDFは再読み込みしても消えません。公開のIssueやコメントに健康情報、レポート、個人情報を載せないでください。

## 開発

Python 3.10以上とNode.js 22以上を使います。追加パッケージは不要です。

```sh
python3 -X utf8 build.py
node test.mjs
```

`src/` が編集対象です。ビルドすると単独で動作する `docs/index.html` と、開発用の `.dev/` が生成されます。配布するHTMLには開発用の確認画面を含めていません。変更後は再ビルドし、テスト後に `docs/index.html` も一緒に更新します。

## 製作者・ライセンス

製作　[Haruki Niwa](https://nha6ki.github.io/) · © 2026

自作部分の[利用条件](LICENSE)に従い、架空のデータで動作を試すために、個人で未改変のWeb版をダウンロードして実行できます。改変版の公開、再配布、商用利用を包括的に許諾するものではありません。GitHubの規約や法令で認められた範囲は制限しません。

PHQ-4、PHQ-9、GAD-7、PHQ-15、DMX-12、BDSx は [評価尺度の出典と利用条件](THIRD_PARTY_NOTICES.md) を確認してください。BDSxの日本語は本アプリ独自の未検証の試訳です。

---

Bipolar Q-Log is a bilingual, browser-based self-monitoring demo for fictional data only. Open `docs/index.html` locally and select **EN**. Refreshing resets the demo. Never enter personal or medical information. This demo does not provide diagnosis, treatment, monitoring or emergency assistance.
