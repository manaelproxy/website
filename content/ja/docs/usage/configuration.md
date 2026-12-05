---
title: 設定
weight: 60
---

Manael は 2 つのコマンドラインフラグと、いくつかの環境変数で設定します。

## コマンドラインフラグ {#flags}

| フラグ          | 環境変数              | デフォルト              | 説明                                                           |
| --------------- | --------------------- | ----------------------- | -------------------------------------------------------------- |
| `-http`         | `PORT`                | `:8080`                 | 待ち受けるアドレス。`PORT` は `:<PORT>` の形式で使用されます。 |
| `-upstream_url` | `MANAEL_UPSTREAM_URL` | `http://localhost:9000` | アップストリーム画像サーバーの URL。                           |

フラグと環境変数の両方が指定されている場合は、フラグが優先されます。

## 環境変数 {#environment-variables}

| 環境変数                   | デフォルト             | 説明                                                                                                                                         |
| -------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `MANAEL_ENABLE_AVIF`       | 無効                   | `true` に設定すると JPEG 画像の AVIF 変換が有効になります。[フォーマット変換](../format-conversion/#converting-to-avif)を参照してください。  |
| `MANAEL_ENABLE_RESIZE`     | 無効                   | `true` に設定すると `w`、`h`、`fit` クエリパラメーターによるリサイズが有効になります。[画像リサイズ](../image-resizing/)を参照してください。 |
| `MANAEL_MAX_IMAGE_SIZE`    | `20971520`（20 MiB）   | Manael が変換するアップストリームのレスポンスの最大サイズ（バイト）。これより大きいレスポンスは変換せずにそのまま返します。                  |
| `MANAEL_MAX_RESIZE_WIDTH`  | 制限なし               | `w` に受け付ける値の上限。                                                                                                                   |
| `MANAEL_MAX_RESIZE_HEIGHT` | 制限なし               | `h` に受け付ける値の上限。                                                                                                                   |
| `MANAEL_ALLOWED_WIDTHS`    | 任意の幅               | `w` に受け付ける値だけをカンマ区切りで並べたリスト。                                                                                         |
| `MANAEL_ALLOWED_HEIGHTS`   | 任意の高さ             | `h` に受け付ける値だけをカンマ区切りで並べたリスト。                                                                                         |
| `MANAEL_DEFAULT_QUALITY`   | WebP は 90、AVIF は 60 | リクエストが `q` で品質を指定しない場合のエンコード品質。[画質設定](../quality-control/#default-behavior)を参照してください。                |
| `MANAEL_METRICS_PORT`      | 無効                   | Prometheus のメトリクスを `/metrics` で公開するポート。[プロダクションガイド](../../production-guide/#monitoring)を参照してください。        |

`MANAEL_ENABLE_AVIF` と `MANAEL_ENABLE_RESIZE` は値がちょうど `true` のときだけ有効になり、それ以外の値では無効のままです。

`MANAEL_MAX_RESIZE_WIDTH`、`MANAEL_MAX_RESIZE_HEIGHT`、`MANAEL_DEFAULT_QUALITY` が正の整数でない場合や、`MANAEL_ALLOWED_WIDTHS`、`MANAEL_ALLOWED_HEIGHTS` に正の整数以外が含まれる場合、書き間違いで制限が黙って無効にならないよう Manael は起動しません。`MANAEL_DEFAULT_QUALITY` に `100` を超える値を指定した場合は `100` として扱われます。`MANAEL_MAX_IMAGE_SIZE` が不正な値の場合は無視され、デフォルト値が使われます。
