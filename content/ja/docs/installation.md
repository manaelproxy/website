---
title: インストールガイド
weight: 10
---

## Docker を使う {#using-docker}

Manael は [Docker](https://www.docker.com/) で動かすことを推奨しています。Docker イメージは [GitHub Container Registry (GHCR)](https://github.com/manaelproxy/manael/pkgs/container/manael) で公開されており、libvips を同梱しているためホストに追加でインストールするものはありません。

各リリースには完全なバージョン（例: `3.2.3`）、マイナーバージョン（`3.2`）、`latest` のタグが付きます。`3` のようなメジャーバージョンだけのタグはありません。マイナーバージョンのタグと `latest` は対象となる新しいリリースが出るたびに付け替えられるため、`3.2` を再度 pull すると `3.2.4` のような新しいパッチリリースが取得されることがあります。設定を変えたときにだけ更新したい場合は、完全なバージョンかイメージのダイジェストを指定してください。

```console
docker run --rm -p 8080:8080 \
  -e MANAEL_UPSTREAM_URL=https://storage.example.com \
  ghcr.io/manaelproxy/manael:3.2
```

## ビルド済みバイナリを使う {#using-a-built-binary}

ビルド済みバイナリは x86_64 と arm64 の GNU/Linux 向け、および Apple シリコン (arm64) の macOS 向けに公開されています。

バイナリは libvips を動的にリンクしているため、ホストに libvips の共有ライブラリが必要です。たとえば Ubuntu 24.04 や Debian 13 では `sudo apt-get install -y libvips42t64`、macOS では `brew install vips` でインストールします。Linux 向けバイナリは Ubuntu 24.04 でビルドされているため、同じかより新しい glibc を持つディストリビューションが必要です。それより古い環境では Docker を使うか、ソースコードからビルドしてください。

### 1. ディレクトリを作る {#create-a-working-directory}

まず Manael をインストールする際にダウンロードしたファイルを展開するためのディレクトリを作ります。

```console
mkdir manael
cd manael
```

### 2. ダウンロード {#download}

GitHub の[リリースページ](https://github.com/manaelproxy/manael/releases)から利用するプラットフォーム向けのアーカイブをダウンロードし、1. で作ったディレクトリに展開します。`v3.x.y` は使用するバージョンに、`Linux_x86_64` は必要に応じて `Linux_arm64` や `Darwin_arm64` に置き換えてください。

```console
wget https://github.com/manaelproxy/manael/releases/download/v3.x.y/manael_v3.x.y_Linux_x86_64.tar.gz
tar xf manael_v3.x.y_Linux_x86_64.tar.gz
```

### 3. インストール {#install}

ファイルをコピーするために `install` コマンドを利用します。`cp` コマンドや `mv` コマンドでも同様の作業はできますが、`install` コマンドを使うことによって適切な実行権限が実行ファイルに与えられます。

```console
sudo install manael /usr/local/bin
```

## ソースコードからビルド {#build-from-source}

Manael のソースコードは [GitHub](https://github.com/manaelproxy/manael) にホストされており、[Go](https://go.dev/) で書かれています。ビルドには Go 1.26 以降、[Git](https://git-scm.com/)、cgo 用の C コンパイラー、[libvips](https://www.libvips.org/) の開発用ヘッダーが必要です。

Debian/Ubuntu の場合:

```console
sudo apt-get install -y build-essential libvips-dev
```

macOS (Homebrew) の場合:

```console
brew install vips
```

リポジトリをクローンし、`manael` コマンドをビルドします。

```console
git clone https://github.com/manaelproxy/manael.git
cd manael
go build -o manael ./cmd/manael
```
