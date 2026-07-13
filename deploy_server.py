#!/usr/bin/env python3
"""
BestLink Deploy — 在阿里云服务器执行
从 GitHub API (api.github.com) 下载所有文件，部署到 /var/www/vic999.com/bestlink/

用法:
  ssh root@47.251.170.110   (或阿里云控制台 VNC)
  # 粘贴以下命令运行:
  curl -s https://api.github.com/repos/vicvv666/bestlink/contents/deploy.py | python3 -c "import sys,json,base64; print(base64.b64decode(json.load(sys.stdin)['content']).decode())" | python3
  
  # 或者直接:
  python3 deploy_bestlink.py
"""

import urllib.request, json, base64, os, subprocess

REPO = "vicvv666/bestlink"
API = f"https://api.github.com/repos/{REPO}/contents"
DEST = "/var/www/vic999.com/bestlink"

FILES = [
    ("index.html", "index.html"),
    ("config.js", "config.js"),
    ("data.js", "data.js"),
    ("app.js", "app.js"),
    ("manifest.json", "manifest.json"),
    ("robots.txt", "robots.txt"),
    ("sitemap.xml", "sitemap.xml"),
    ("go/index.html", "go/index.html"),
    ("go/logo-design.html", "go/logo-design.html"),
    ("go/web-development.html", "go/web-development.html"),
    ("go/branding.html", "go/branding.html"),
    ("go/video-editing.html", "go/video-editing.html"),
    ("go/social-media.html", "go/social-media.html"),
    ("go/seo.html", "go/seo.html"),
    ("go/voice-over.html", "go/voice-over.html"),
    ("go/illustration.html", "go/illustration.html"),
    ("go/copywriting.html", "go/copywriting.html"),
    ("go/app-development.html", "go/app-development.html"),
    ("go/wordpress.html", "go/wordpress.html"),
    ("go/business-cards.html", "go/business-cards.html"),
    ("go/3d-modeling.html", "go/3d-modeling.html"),
    ("go/podcast-editing.html", "go/podcast-editing.html"),
    ("go/email-marketing.html", "go/email-marketing.html"),
]

def fetch(path):
    """Download file from GitHub contents API as base64, return decoded bytes"""
    url = f"{API}/{path}"
    req = urllib.request.Request(url)
    req.add_header("User-Agent", "bestlink-deploy")
    resp = urllib.request.urlopen(req, timeout=30)
    data = json.loads(resp.read())
    return base64.b64decode(data["content"])

def main():
    print("=== BestLink Deploy from GitHub API ===")

    # 1. Create dirs
    os.makedirs(f"{DEST}/go", exist_ok=True)
    print("[1/4] Directories created")

    # 2. Download all files
    print(f"[2/4] Downloading {len(FILES)} files...")
    for github_path, local_name in FILES:
        try:
            content = fetch(github_path)
            dest_path = f"{DEST}/{github_path}"
            os.makedirs(os.path.dirname(dest_path), exist_ok=True)
            with open(dest_path, "wb") as f:
                f.write(content)
            print(f"  OK  {github_path:40s} {len(content):>7,} bytes")
        except Exception as e:
            print(f"  ERR {github_path}: {e}")

    # 3. Set permissions
    subprocess.run(["chown", "-R", "nginx:nginx", DEST], check=False)
    subprocess.run(["chmod", "-R", "755", DEST], check=False)
    print("[3/4] Permissions set")

    # 4. Configure nginx
    print("[4/4] Configuring nginx...")
    conf_path = "/etc/nginx/conf.d/vic999.conf"

    # Backup
    subprocess.run(["cp", conf_path, f"{conf_path}.bak.bl"])

    with open(conf_path, "r") as f:
        c = f.read()

    if "BestLink" not in c:
        block = (
            "    # /BestLink - Fiverr affiliate hub\n"
            "    location /BestLink/ {\n"
            "        alias /var/www/vic999.com/bestlink/;\n"
            "        index index.html;\n"
            "        try_files $uri $uri/ /BestLink/index.html;\n"
            "    }\n"
            "    location = /BestLink { return 301 /BestLink/; }\n\n"
        )
        c = c.replace("    location = /ads.txt", block + "    location = /ads.txt")
        with open(conf_path, "w") as f:
            f.write(c)
        print("  INSERTED BestLink location")
    else:
        print("  BestLink config already exists")

    # Test nginx
    test = subprocess.run(["nginx", "-t"], capture_output=True, text=True)
    test_output = test.stdout + test.stderr
    print(f"  nginx -t: {test_output.strip()[:80]}")

    if "successful" in test_output:
        subprocess.run(["systemctl", "reload", "nginx"])
        print("  nginx reloaded!")

        # Verify
        verify = subprocess.run(
            ["curl", "-sI", "http://127.0.0.1/BestLink/", "-H", "Host: vic999.com"],
            capture_output=True, text=True
        )
        print(f"  HTTP test: {verify.stdout[:80]}")
    else:
        print("  CONFIG FAILED - restoring backup")
        subprocess.run(["cp", f"{conf_path}.bak.bl", conf_path])
        subprocess.run(["systemctl", "reload", "nginx"])

    print("\n=== DEPLOY COMPLETE ===")
    print(f"URL: https://vic999.com/BestLink/")

if __name__ == "__main__":
    main()
