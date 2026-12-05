---
title: 使い始める
weight: 10
---

待ち受けるアドレスとアップストリームサーバーの URL を指定して Manael を起動します。

```console
manael -http=:8080 -upstream_url=http://localhost:9000
```

| フラグ          | デフォルト                                                     | 説明                                 |
| --------------- | -------------------------------------------------------------- | ------------------------------------ |
| `-http`         | `:8080`（`PORT` が設定されている場合は `:<PORT>`）             | 待ち受けるアドレス。                 |
| `-upstream_url` | `MANAEL_UPSTREAM_URL` の値、未設定なら `http://localhost:9000` | アップストリーム画像サーバーの URL。 |

起動後、Manael は指定したアドレスでリクエストを受け付け、すべてのリクエストをアップストリームサーバーへプロキシし、その途中で画像を変換します。リクエストのパスとクエリ文字列はアップストリームの URL に付け足されるため、上のコマンドの場合、`http://localhost:8080/photos/cat.jpg` へのリクエストは `http://localhost:9000/photos/cat.jpg` から取得されます。

変換が動作していることを確かめるには、`Accept` ヘッダーに `image/webp` を含めて画像をリクエストします。

```console
curl -s -o /dev/null -D - -H "Accept: image/webp" http://localhost:8080/photos/cat.jpg
```

画像が変換された場合、レスポンスヘッダーに `Content-Type: image/webp` が含まれます。Manael が画像を変換する条件については[フォーマット変換](../format-conversion/)を、AVIF やリサイズなどの機能を有効にする環境変数については[設定](../configuration/)を参照してください。
