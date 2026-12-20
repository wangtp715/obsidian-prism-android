#!/usr/bin/env python3
"""
Cross-platform APK web asset patcher for Obsidian Prism Mobile.
Injects obsidian-prism-upstream.css, obsidian-prism-mobile.css, obsidian-prism-mobile.js
into assets/web/ of an Antigravity for Android APK and strips old META-INF signatures.
"""
import os
import sys
import zipfile
from datetime import datetime, timezone

def main():
    if len(sys.argv) < 3:
        print("Usage: patch_apk.py <input.apk> <output_unsigned.apk> [github_repo]")
        sys.exit(1)

    in_apk = sys.argv[1]
    out_apk = sys.argv[2]
    github_repo = sys.argv[3].strip() if len(sys.argv) > 3 else ""

    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    upstream_css_path = os.path.join(root, "upstream", "obsidian-prism", "style.css")
    mobile_css_path = os.path.join(root, "src", "obsidian-prism-mobile.css")
    mobile_js_path = os.path.join(root, "src", "obsidian-prism-mobile.js")
    loader_js_path = os.path.join(root, "src", "obsidian-prism-loader.js")

    with open(upstream_css_path, "r", encoding="utf-8") as f:
        upstream_css = f.read()
    with open(mobile_css_path, "r", encoding="utf-8") as f:
        mobile_css = f.read()
    with open(mobile_js_path, "r", encoding="utf-8") as f:
        mobile_js = f.read()
    with open(loader_js_path, "r", encoding="utf-8") as f:
        loader_js = f.read()

    build_ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    if github_repo:
        mobile_js = mobile_js.replace("__PRISM_DEFAULT_UPDATE_REPO__", github_repo)
        loader_js = loader_js.replace("__PRISM_DEFAULT_UPDATE_REPO__", github_repo)
    mobile_js = mobile_js.replace("__PRISM_BUILD_TS__", build_ts)
    loader_js = loader_js.replace("__PRISM_BUILD_TS__", build_ts)

    replace_names = {
        "assets/web/index.html",
        "assets/web/obsidian-prism-upstream.css",
        "assets/web/obsidian-prism-mobile.css",
        "assets/web/obsidian-prism-mobile.js",
        "assets/web/obsidian-prism-loader.js",
    }

    with zipfile.ZipFile(in_apk, "r") as zin:
        index_html = zin.read("assets/web/index.html").decode("utf-8")

        if "obsidian-prism-mobile.css" not in index_html:
            anchor_css = '<link rel="stylesheet" href="./compiled_tailwind.css" />'
            inject_css = (
                anchor_css
                + '\n    <link rel="stylesheet" href="./obsidian-prism-upstream.css" />'
                + '\n    <link id="ag-prism-m-builtin-css" rel="stylesheet" href="./obsidian-prism-mobile.css" />'
            )
            if anchor_css in index_html:
                index_html = index_html.replace(anchor_css, inject_css, 1)
            else:
                index_html = index_html.replace(
                    "</head>",
                    '    <link rel="stylesheet" href="./obsidian-prism-upstream.css" />\n'
                    '    <link id="ag-prism-m-builtin-css" rel="stylesheet" href="./obsidian-prism-mobile.css" />\n  </head>',
                    1,
                )

        if "obsidian-prism-loader.js" not in index_html:
            anchor_js = '<script src="./generated/patches/theme_sync.js"></script>'
            inject_js = anchor_js + '\n    <script defer src="./obsidian-prism-loader.js"></script>'
            if anchor_js in index_html:
                index_html = index_html.replace(anchor_js, inject_js, 1)
            else:
                index_html = index_html.replace(
                    '<script src="./main.js"></script>',
                    '<script defer src="./obsidian-prism-loader.js"></script>\n    <script src="./main.js"></script>',
                    1,
                )

        os.makedirs(os.path.dirname(os.path.abspath(out_apk)), exist_ok=True)
        with zipfile.ZipFile(out_apk, "w") as zout:
            for item in zin.infolist():
                name = item.filename
                if name.startswith("META-INF/") and (
                    name == "META-INF/MANIFEST.MF"
                    or name.endswith((".SF", ".RSA", ".DSA", ".EC"))
                ):
                    continue
                if name in replace_names:
                    continue
                data = zin.read(name)
                zout.writestr(item, data, compress_type=item.compress_type)

            zout.writestr("assets/web/index.html", index_html.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)
            zout.writestr("assets/web/obsidian-prism-upstream.css", upstream_css.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)
            zout.writestr("assets/web/obsidian-prism-mobile.css", mobile_css.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)
            zout.writestr("assets/web/obsidian-prism-mobile.js", mobile_js.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)
            zout.writestr("assets/web/obsidian-prism-loader.js", loader_js.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)

    print(f"Patched APK written to {out_apk}")

if __name__ == "__main__":
    main()
