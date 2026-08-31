import os
import sys
import time
import subprocess
import threading
import re

# Ensure UTF-8 output encoding
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

def start_flask():
    from app import app
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)

def main():
    print("========================================================")
    print("   SURAKSHA AI 2.0 - PUBLIC LIVE SERVER INITIALIZER    ")
    print("========================================================")
    
    # 1. Start Flask in background thread
    t = threading.Thread(target=start_flask, daemon=True)
    t.start()
    time.sleep(2)
    print("[+] Local server running on http://127.0.0.1:5000")

    # 2. Launch Cloudflare Tunnel
    print("[+] Launching Cloudflare Tunnel for instant public HTTPS link...")
    cloudflared_path = os.path.abspath("cloudflared.exe")
    
    proc = subprocess.Popen(
        [cloudflared_path, "tunnel", "--url", "http://127.0.0.1:5000", "--no-autoupdate"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        encoding="utf-8",
        errors="ignore"
    )

    public_url = None
    for line in proc.stdout:
        match = re.search(r'https://[a-zA-Z0-9-]+\.trycloudflare\.com', line)
        if match:
            public_url = match.group(0)
            break

    if public_url:
        print("\n" + "="*64)
        print("  YOUR PUBLIC LIVE WEBSITE LINK IS READY!")
        print("  PUBLIC URL: " + public_url)
        print("="*64)
        print("\nOpen this URL on your mobile phone or share with anyone!\n")
        
        with open("PUBLIC_LIVE_LINK.txt", "w", encoding="utf-8") as f:
            f.write(public_url + "\n")
            
        try:
            # Keep process alive
            proc.wait()
        except KeyboardInterrupt:
            proc.terminate()
            print("\n[!] Public tunnel closed.")
    else:
        print("[!] Could not detect tunnel URL automatically.")

if __name__ == "__main__":
    main()
