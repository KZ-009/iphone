# きょうのコーデ
天気予報から、その日の服装を提案するWebアプリです。ビルドは不要で、このフォルダをそのままHTTPSで公開すると動きます。

## iPhoneに入れる
1. 公開したURLをSafariで開く
2. 共有ボタン →「ホーム画面に追加」

## 提案を変える
服の種類、気温の範囲、色の組み合わせは `outfit.js` にあります。

天気データ: [Open-Meteo](https://open-meteo.com/)(CC BY 4.0、無料枠は非商用のみ)。
場所と設定は端末内に保存します。天気の取得のため、約1km単位に丸めた位置をOpen-Meteoへ送ります。

## 手持ちの服
登録した写真は端末内(IndexedDB)にだけ保存し、送信しません。通信先は `index.html` のContent-Security-Policyで天気と都市検索に限定しています。写真や書き出したファイル(`closet-backup.json`)は、このリポジトリに入れないでください。

## 更新するとき
`index.html` と `sw.js` の `?v=` と、`sw.js` の `CACHE` の番号を上げます。

## テスト
Playwrightが使える環境で `node test/test.js` を実行します。天気はテスト用の値に差し替えます。
