#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
ndk="${1:?Pass the Android NDK directory}"
toolchain="$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin"
export CARGO_TARGET_DIR="$PWD/native/rust/target"
build() {
  local target="$1" abi="$2" compiler="$3" variable="$4"
  test -x "$toolchain/$compiler"
  rustup target add "$target"
  env "$variable=$toolchain/$compiler" cargo build --release --target "$target" --manifest-path native/rust/Cargo.toml
  mkdir -p "app/src/main/cpp/rust-libs/$abi"
  cp "$CARGO_TARGET_DIR/$target/release/libatomic_grid_math.a" "app/src/main/cpp/rust-libs/$abi/"
}
build aarch64-linux-android arm64-v8a aarch64-linux-android29-clang CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER
build x86_64-linux-android x86_64 x86_64-linux-android29-clang CARGO_TARGET_X86_64_LINUX_ANDROID_LINKER
