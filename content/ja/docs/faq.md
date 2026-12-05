---
title: よくある質問
weight: 90
---

## Manael はなぜ PNG を AVIF に変換しないのですか? {#png-avif}

PNG から AVIF へのエンコードは、互換性・エンコード速度・アルファチャンネルの扱いを優先するために意図的に無効化されています。PNG はクライアントが対応している場合、引き続き WebP へ変換されます。

詳細は[対応フォーマット]({{< relref "supported-formats" >}})ページの変換対応表をご覧ください。

## Amazon S3 バケットの URL を `-upstream_url` として使用できますか? {#s3-upstream}

はい、Manael がリクエストに署名せずにオブジェクトを読み取れる場合は使用できます。バケットは、パブリックに、または Manael が稼働しているネットワークを許可するバケットポリシーによって、匿名での読み取りを許可している必要があります。Manael はアップストリームへのリクエストに署名しないため、AWS の認証情報が必要なバケットは直接使用できません。

## Manael は変換した画像をキャッシュしますか? {#caching}

いいえ。Manael は完全にステートレスな処理プロキシとして動作します。キャッシュには Manael の前段に CDN を配置してご利用ください。

## `curl -I` で確認すると元のフォーマットのままなのはなぜですか? {#curl-head}

`curl -I` は `HEAD` リクエストを送りますが、Manael が変換するのは `GET` リクエストだけです。変換後のレスポンスのヘッダーを確認するには `curl -s -o /dev/null -D -`（または `curl -sI -X GET`）を使用してください。変換が行われる条件の一覧は[フォーマット変換]({{< relref "format-conversion#conversion-conditions" >}})を参照してください。

## 画像がリサイズされないのはなぜですか? {#not-resized}

`MANAEL_ENABLE_RESIZE=true` が設定されていること、そしてリクエストが Manael の変換対象であること（JPEG、PNG、静止画 GIF の画像に対する、`Accept` ヘッダーに `image/webp` または `image/avif` を含む `GET` リクエストであること）を確認してください。Manael は変換と同時にだけリサイズするため、WebP にも AVIF にも対応していないクライアントには元のサイズの画像が返されます。[画像リサイズ]({{< relref "image-resizing#resizing-and-conversion" >}})を参照してください。
