---
title: Installation Guide
weight: 10
---

## Using Docker {#using-docker}

It is recommended to run Manael with [Docker](https://www.docker.com/). The image is published on [GitHub Container Registry (GHCR)](https://github.com/manaelproxy/manael/pkgs/container/manael) and includes libvips, so nothing else has to be installed on the host.

Each release is tagged with its full version (for example `3.2.3`), its minor version (`3.2`), and `latest`. There is no major-version-only tag such as `3`. The minor-version tag and `latest` move to each newer release they cover, so pulling `3.2` again can bring a newer patch release such as `3.2.4`. To upgrade only when you change the configuration, pin the full version or the image digest.

```console
docker run --rm -p 8080:8080 \
  -e MANAEL_UPSTREAM_URL=https://storage.example.com \
  ghcr.io/manaelproxy/manael:3.2
```

## Using a binary {#using-a-built-binary}

Prebuilt binaries are published for GNU/Linux on x86_64 and arm64, and for macOS on Apple silicon (arm64).

The binaries link to libvips dynamically, so the libvips shared library has to be installed on the host: for example `sudo apt-get install -y libvips42t64` on Ubuntu 24.04 or Debian 13, or `brew install vips` on macOS. The Linux binaries are built on Ubuntu 24.04 and need a distribution with the same or a newer glibc; on older systems, use Docker or build from source.

### 1. Create a working directory {#create-a-working-directory}

First, create a working directory to extract the downloaded file when installing Manael.

```console
mkdir manael
cd manael
```

### 2. Download {#download}

Download the archive for your platform from the [release page](https://github.com/manaelproxy/manael/releases) on GitHub and extract it into the directory created in step 1. Replace `v3.x.y` with the version you want, and `Linux_x86_64` with `Linux_arm64` or `Darwin_arm64` as needed.

```console
wget https://github.com/manaelproxy/manael/releases/download/v3.x.y/manael_v3.x.y_Linux_x86_64.tar.gz
tar xf manael_v3.x.y_Linux_x86_64.tar.gz
```

### 3. Install {#install}

Use the `install` command to copy the file. You can do the same thing with the `cp` and `mv` commands, but using the `install` command gives the executable the appropriate execution permissions.

```console
sudo install manael /usr/local/bin
```

## Build from source {#build-from-source}

The source code is hosted on [GitHub](https://github.com/manaelproxy/manael), and Manael is written in [Go](https://go.dev/). Building it requires Go 1.26 or newer, [Git](https://git-scm.com/), a C compiler for cgo, and the [libvips](https://www.libvips.org/) development headers.

On Debian/Ubuntu:

```console
sudo apt-get install -y build-essential libvips-dev
```

On macOS (Homebrew):

```console
brew install vips
```

Then clone the repository and build the `manael` command:

```console
git clone https://github.com/manaelproxy/manael.git
cd manael
go build -o manael ./cmd/manael
```
