#!/data/user/0/com.agy/files/usr/bin/bash
# Obsidian Prism Mobile — Shizuku Silent One-Click Updater for Antigravity Android
# Zero Python dependencies: uses bash, curl, awk, rish (Shizuku), and agy-notify.

set -euo pipefail

export PREFIX="/data/user/0/com.agy/files/usr"
export PATH="$PREFIX/bin:/data/user/0/com.agy/files/runtime/bin:$PATH"
export HOME="/data/user/0/com.agy/files"
export SSL_CERT_FILE="$PREFIX/etc/tls/cert.pem"
export CURL_CA_BUNDLE="$PREFIX/etc/tls/cert.pem"

REPO="${PRISM_UPDATE_REPO:-wangtp715/obsidian-prism-android}"
PKG_NAME="com.agy"
STATE_DIR="$HOME/.gemini/prism-updater"
STATE_FILE="$STATE_DIR/state.env"
CACHE_DIR="$HOME/.cache/prism-updater"
REMOTE_TMP_APK="/data/local/tmp/prism-update.apk"
REMOTE_LOG="/data/local/tmp/prism-install.log"

MODE="upgrade"
FORCE=0
NO_RELAUNCH=0
DO_NOTIFY=0
LOCAL_APK=""

usage() {
  cat <<'EOF'
Obsidian Prism Mobile — Shizuku 静默一键升级工具

用法:
  prism-update [选项]

选项:
  (默认)                  检查最新版本，若有新版则通过 Shizuku 静默覆盖安装并自动重启 AGY
  --check                 仅检查是否有更新（不下载安装）
  --notify                与 --check 配合使用，发现新版时发送安卓系统通知
  -f, --force             强制重新下载并静默覆盖安装当前最新 Release
  --install-file <apk>    直接使用 Shizuku 静默覆盖安装指定本地 APK
  --no-relaunch           安装完成后不自动重新拉起 AGY
  --seed                  将当前云端最新 Release 标记为本地已安装基线（不下载安装）
  --status                查看 Shizuku 状态、已安装版本、本地记录与上次安装日志
  --repo <owner/repo>     指定 GitHub 仓库（默认: wangtp715/obsidian-prism-android）
  -h, --help              显示此帮助信息
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --check) MODE="check" ;;
    --status) MODE="status" ;;
    --seed) MODE="seed" ;;
    --notify) DO_NOTIFY=1 ;;
    -f|--force) FORCE=1 ;;
    --no-relaunch) NO_RELAUNCH=1 ;;
    --install-file)
      MODE="local"
      shift
      LOCAL_APK="${1:-}"
      [ -n "$LOCAL_APK" ] || { echo "错误: --install-file 需要提供 APK 路径" >&2; exit 1; }
      ;;
    --repo)
      shift
      REPO="${1:-}"
      [ -n "$REPO" ] || { echo "错误: --repo 需要提供 owner/repo" >&2; exit 1; }
      ;;
    -h|--help) usage; exit 0 ;;
    *) echo "未知参数: $1" >&2; usage; exit 1 ;;
  esac
  shift
done

notify() {
  local title="$1"
  local msg="$2"
  if command -v agy-notify >/dev/null 2>&1; then
    agy-notify post -t "$title" -m "$msg" >/dev/null 2>&1 || true
  fi
}

check_shizuku() {
  if ! command -v rish >/dev/null 2>&1; then
    echo "错误: 未找到 rish 命令，请确认在 Antigravity Android 环境中运行。" >&2
    return 1
  fi
  local uid_out
  if ! uid_out=$(rish -n -T 10 -c "id -u" 2>&1); then
    echo "错误: Shizuku 未运行或未向 AGY 授权 (rish 执行失败): $uid_out" >&2
    return 1
  fi
  if [ "$uid_out" != "2000" ] && [ "$uid_out" != "0" ]; then
    echo "错误: Shizuku 返回异常 UID ($uid_out)" >&2
    return 1
  fi
  return 0
}

get_installed_ver() {
  rish -n -T 10 -c "dumpsys package $PKG_NAME | grep -m1 'versionName='" 2>/dev/null \
    | sed -E 's/.*versionName=([^[:space:]]+).*/\1/' || echo "unknown"
}

load_state() {
  INSTALLED_TAG=""
  INSTALLED_UPDATED_AT=""
  INSTALLED_APK_NAME=""
  if [ -f "$STATE_FILE" ]; then
    # shellcheck disable=SC1090
    . "$STATE_FILE" || true
  fi
}

save_state() {
  mkdir -p "$STATE_DIR"
  cat > "$STATE_FILE" <<EOF
INSTALLED_TAG='$1'
INSTALLED_UPDATED_AT='$2'
INSTALLED_APK_NAME='$3'
LAST_UPDATE_TIME='$(date -u +"%Y-%m-%dT%H:%M:%SZ")'
EOF
}

fetch_latest_release() {
  local api_url="https://api.github.com/repos/${REPO}/releases/latest"
  local json
  json=$(curl -fsSL --connect-timeout 15 --max-time 30 \
    -H "Accept: application/vnd.github+json" \
    -H "User-Agent: ObsidianPrismMobileUpdater/1.0" \
    "$api_url")

  # Normalize minified or pretty-printed JSON so each key/value pair is on its own line
  local parsed
  parsed=$(printf '%s\n' "$json" | sed -E 's/,"/\n"/g; s/\{"/\{\n"/g; s/"\}/"\n\}/g; s/\[/\[\n/g; s/\]/\n\]/g' | awk '
    BEGIN { in_assets=0; tag=""; name=""; size=""; upd=""; url=""; found=0 }
    !in_assets && /"tag_name"[[:space:]]*:/ && tag == "" {
      s = $0; sub(/.*"tag_name"[[:space:]]*:[[:space:]]*"/, "", s); sub(/".*/, "", s); tag = s
    }
    /"assets"[[:space:]]*:[[:space:]]*\[/ { in_assets = 1 }
    in_assets && !found {
      if (/"name"[[:space:]]*:/) {
        s = $0; sub(/.*"name"[[:space:]]*:[[:space:]]*"/, "", s); sub(/".*/, "", s); name = s
      } else if (/"size"[[:space:]]*:/) {
        s = $0; sub(/.*"size"[[:space:]]*:[[:space:]]*/, "", s); sub(/[^0-9].*/, "", s); size = s
      } else if (/"updated_at"[[:space:]]*:/) {
        s = $0; sub(/.*"updated_at"[[:space:]]*:[[:space:]]*"/, "", s); sub(/".*/, "", s); upd = s
      } else if (/"browser_download_url"[[:space:]]*:/) {
        s = $0; sub(/.*"browser_download_url"[[:space:]]*:[[:space:]]*"/, "", s); sub(/".*/, "", s); url = s
        if (name ~ /\.apk$/) { found = 1 }
      }
    }
    END {
      print "REL_TAG=" tag
      print "APK_NAME=" name
      print "APK_SIZE=" size
      print "APK_UPDATED_AT=" upd
      print "APK_URL=" url
      print "APK_FOUND=" found
    }
  ')

  REL_TAG=$(printf '%s\n' "$parsed" | sed -n 's/^REL_TAG=//p')
  APK_NAME=$(printf '%s\n' "$parsed" | sed -n 's/^APK_NAME=//p')
  APK_SIZE=$(printf '%s\n' "$parsed" | sed -n 's/^APK_SIZE=//p')
  APK_UPDATED_AT=$(printf '%s\n' "$parsed" | sed -n 's/^APK_UPDATED_AT=//p')
  APK_URL=$(printf '%s\n' "$parsed" | sed -n 's/^APK_URL=//p')
  APK_FOUND=$(printf '%s\n' "$parsed" | sed -n 's/^APK_FOUND=//p')

  if [ "$APK_FOUND" != "1" ] || [ -z "$APK_URL" ]; then
    echo "错误: 仓库 $REPO 的最新 Release 中未找到 .apk 文件。" >&2
    return 1
  fi
}

verify_apk_file() {
  local file="$1"
  local expected_size="${2:-0}"
  if [ ! -f "$file" ]; then
    echo "错误: APK 文件不存在: $file" >&2
    return 1
  fi
  local actual_size
  actual_size=$(wc -c < "$file" | tr -d '[:space:]')
  if [ "$actual_size" -lt 1048576 ]; then
    echo "错误: APK 文件过小 (${actual_size} bytes)，可能下载不完整。" >&2
    return 1
  fi
  if [ "$expected_size" -gt 0 ] && [ "$actual_size" -ne "$expected_size" ]; then
    echo "错误: APK 大小校验失败 (实际: $actual_size, 期望: $expected_size)" >&2
    return 1
  fi
  # Check ZIP/APK magic header PK\x03\x04
  local magic
  magic=$(dd if="$file" bs=4 count=1 2>/dev/null | od -An -tx1 | tr -d ' \n')
  if [ "$magic" != "504b0304" ]; then
    echo "错误: 文件头校验失败 ($magic)，不是有效的 APK/ZIP 包。" >&2
    return 1
  fi
}

stage_and_silent_install() {
  local src_apk="$1"
  local tag_label="$2"
  local upd_label="$3"
  local name_label="$4"

  check_shizuku

  echo "[3/4] 正在将 APK 传输到 Shizuku 临时目录 ($REMOTE_TMP_APK)..."
  # Transfer via shared storage if writable (fast), else pipe directly via rish stdin
  if [ -w "/storage/emulated/0/Download" ]; then
    local shared_tmp="/storage/emulated/0/Download/.prism-update-tmp.apk"
    cp -f "$src_apk" "$shared_tmp"
    RISH_TIMEOUT=0 rish -n -c "cp -f '$shared_tmp' '$REMOTE_TMP_APK' && chmod 644 '$REMOTE_TMP_APK' && rm -f '$shared_tmp'"
  else
    RISH_TIMEOUT=0 rish -c "cat > '$REMOTE_TMP_APK' && chmod 644 '$REMOTE_TMP_APK'" < "$src_apk"
  fi

  # Persist state before pm install kills com.agy
  if [ -n "$tag_label" ]; then
    save_state "$tag_label" "$upd_label" "$name_label"
  fi

  local relaunch_cmd=""
  if [ "$NO_RELAUNCH" -eq 0 ]; then
    relaunch_cmd="sleep 1; monkey -p $PKG_NAME -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1 || true;"
  fi

  echo "[4/4] 已交给 Shizuku 后台执行静默覆盖安装..."
  echo "      注意: 安装期间 AGY 会短暂重启以完成替换，请稍候 3~8 秒。"
  notify "黑曜棱镜静默升级中" "正在通过 Shizuku 覆盖安装 ${tag_label:-本地 APK}，稍后将自动重启 AGY..."

  # Run pm install in a detached Shizuku shell (uid=2000) so killing com.agy won't abort the install
  rish -n -T 15 -c "nohup sh -c '
    echo \"=== Prism Shizuku Install \$(date) ===\" > $REMOTE_LOG
    sleep 1
    if pm install -r $REMOTE_TMP_APK >> $REMOTE_LOG 2>&1; then
      echo \"INSTALL_SUCCESS\" >> $REMOTE_LOG
      rm -f $REMOTE_TMP_APK
      $relaunch_cmd
    else
      echo \"INSTALL_FAILED\" >> $REMOTE_LOG
    fi
  ' >/dev/null 2>&1 </dev/null &"

  echo "✅ 静默升级指令已下发到 Shizuku，AGY 将自动完成升级并重新打开。"
}

case "$MODE" in
  status)
    echo "=== 黑曜棱镜 Shizuku 静默升级状态 ==="
    echo "目标仓库: $REPO"
    if check_shizuku; then
      echo "Shizuku (rish): ✅ 正常已授权"
      echo "当前已装 AGY 版本: v$(get_installed_ver)"
    else
      echo "Shizuku (rish): ❌ 未连接或未授权"
    fi
    load_state
    echo "本地记录版本: ${INSTALLED_TAG:-<未记录>}"
    echo "本地记录构建时间: ${INSTALLED_UPDATED_AT:-<未记录>}"
    if rish -n -T 10 -c "test -f $REMOTE_LOG" 2>/dev/null; then
      echo "--- 上次 Shizuku 安装日志 ---"
      rish -n -T 10 -c "cat $REMOTE_LOG"
    fi
    if command -v agy-daemon >/dev/null 2>&1; then
      echo "--- 后台定时任务 (agy-daemon) ---"
      agy-daemon list || true
    fi
    ;;

  seed)
    echo "正在获取云端最新 Release 作为本地基线..."
    fetch_latest_release
    save_state "$REL_TAG" "$APK_UPDATED_AT" "$APK_NAME"
    echo "✅ 已记录当前基线: $REL_TAG (构建时间: $APK_UPDATED_AT)"
    ;;

  local)
    verify_apk_file "$LOCAL_APK" 0
    stage_and_silent_install "$LOCAL_APK" "" "" "$(basename "$LOCAL_APK")"
    ;;

  check|upgrade)
    echo "[1/4] 正在检查 $REPO 最新 Release..."
    fetch_latest_release
    load_state
    CUR_VER="unknown"
    if check_shizuku 2>/dev/null; then
      CUR_VER=$(get_installed_ver)
    fi

    HAS_UPDATE=0
    REASON=""
    if [ "$FORCE" -eq 1 ]; then
      HAS_UPDATE=1
      REASON="强制覆盖安装"
    elif [ -z "$INSTALLED_UPDATED_AT" ]; then
      # First time without state: compare semver tag vs installed versionName
      if [ "${REL_TAG#v}" != "${CUR_VER#v}" ] && [ "$CUR_VER" != "unknown" ]; then
        HAS_UPDATE=1
        REASON="发现新底包版本 ($CUR_VER -> $REL_TAG)"
      else
        HAS_UPDATE=1
        REASON="首次同步构建时间基线 ($REL_TAG / $APK_UPDATED_AT)"
      fi
    elif [ "$REL_TAG" != "$INSTALLED_TAG" ]; then
      HAS_UPDATE=1
      REASON="新版本 ($INSTALLED_TAG -> $REL_TAG)"
    elif [ "$APK_UPDATED_AT" != "$INSTALLED_UPDATED_AT" ]; then
      HAS_UPDATE=1
      REASON="同底包皮肤热更新 ($APK_UPDATED_AT)"
    fi

    if [ "$MODE" = "check" ]; then
      echo "当前已装版本: v${CUR_VER} (记录: ${INSTALLED_TAG:-无} / ${INSTALLED_UPDATED_AT:-无})"
      echo "云端最新版本: ${REL_TAG} (${APK_NAME}, 构建于 ${APK_UPDATED_AT})"
      if [ "$HAS_UPDATE" -eq 1 ]; then
        echo "🔔 检测到可用更新: $REASON"
        if [ "$DO_NOTIFY" -eq 1 ]; then
          notify "黑曜棱镜有新版本 (${REL_TAG})" "${REASON}，打开 AGY 运行 prism-update 即可静默升级"
        fi
        exit 0
      else
        echo "✅ 当前已是最新构建。"
        exit 0
      fi
    fi

    if [ "$HAS_UPDATE" -eq 0 ]; then
      echo "✅ 当前已是最新构建 (${REL_TAG} / ${APK_UPDATED_AT})，无需升级。"
      echo "   如需强制重装，请运行: prism-update --force"
      exit 0
    fi

    echo "发现更新: $REASON"
    echo "[2/4] 正在下载 ${APK_NAME} ($((APK_SIZE / 1048576)) MB)..."
    mkdir -p "$CACHE_DIR"
    TMP_APK="$CACHE_DIR/prism-latest.apk"
    rm -f "$TMP_APK"
    curl -fL --retry 3 --retry-delay 2 --progress-bar -o "$TMP_APK" "$APK_URL"

    verify_apk_file "$TMP_APK" "$APK_SIZE"
    stage_and_silent_install "$TMP_APK" "$REL_TAG" "$APK_UPDATED_AT" "$APK_NAME"
    rm -f "$TMP_APK"
    ;;
esac
