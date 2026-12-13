"""One-time setup, run by the owner on their own computer:

    python tools/youtube_auth.py [path to client_secret_*.json]

Without a path it takes the newest client_secret*.json in the Downloads folder. Opens Google's consent page, checks that the chosen account owns the battwise channel, then saves
YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN as GitHub Actions secrets with the gh CLI.
Nothing secret is printed or written to disk.
"""
import base64, hashlib, http.server, json, os, pathlib, secrets, subprocess, sys, urllib.parse, urllib.request, webbrowser

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import youtube

CHANNEL = "UCnV-fQHxKFCaMuSyThyHCPQ"  # youtube.com/@battwise
REPO = "battwiseco/battwise"
SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"


def main():
    files = [pathlib.Path(sys.argv[1])] if len(sys.argv) > 1 else sorted(
        (pathlib.Path.home() / "Downloads").glob("client_secret*.json"), key=lambda p: p.stat().st_mtime)
    if not files:
        sys.exit("İndirilenler klasöründe client_secret ile başlayan dosya yok. Önce Google'dan 'Download JSON' ile indir.")
    print(f"Anahtar dosyası: {files[-1].name}")
    client = json.loads(files[-1].read_text(encoding="utf-8"))["installed"]
    state, verifier = secrets.token_urlsafe(24), secrets.token_urlsafe(64)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    result = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(self.path).query))
            ok = q.get("state") == state
            if ok:
                result.update(q)
            self.send_response(200 if ok else 400)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write("Tamam. Bu sekmeyi kapatıp terminale dönebilirsin.".encode() if ok else b"")

        def log_message(self, *a):  # the request line contains the one-time code
            pass

    srv = http.server.HTTPServer(("127.0.0.1", 0), Handler)
    redirect = f"http://127.0.0.1:{srv.server_port}"
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": client["client_id"], "redirect_uri": redirect, "response_type": "code", "scope": SCOPES,
        "access_type": "offline", "prompt": "select_account consent", "state": state,
        "code_challenge": challenge, "code_challenge_method": "S256"})
    print("Tarayıcıda Google izin sayfası açılıyor. Battwise hesabını seç.\nAçılmazsa bu adresi Chrome'a yapıştır:\n" + url)
    webbrowser.open(url)
    while not result:
        srv.handle_request()
    if "code" not in result:
        sys.exit(f"İzin verilmedi: {result.get('error')}")
    data = urllib.parse.urlencode({
        "code": result["code"], "client_id": client["client_id"], "client_secret": client["client_secret"],
        "redirect_uri": redirect, "grant_type": "authorization_code", "code_verifier": verifier}).encode()
    tok = youtube.http(urllib.request.Request("https://oauth2.googleapis.com/token", data=data))[1]
    missing = set(SCOPES.split()) - set(tok.get("scope", "").split())
    if missing:
        sys.exit("İzin sayfasındaki iki kutu da işaretli olmalı. Komutu yeniden çalıştır.")
    cid, name, _ = youtube.my_channel(tok["access_token"])
    if cid != CHANNEL:
        sys.exit(f"Yanlış kanal seçildi: {name}. Hiçbir şey kaydedilmedi. Komutu yeniden çalıştırıp Battwise hesabını seç.")
    for key, value in (("YT_CLIENT_ID", client["client_id"]), ("YT_CLIENT_SECRET", client["client_secret"]),
                       ("YT_REFRESH_TOKEN", tok["refresh_token"])):
        subprocess.run(["gh", "secret", "set", key, "--repo", REPO], input=value.encode(), check=True, stdout=subprocess.DEVNULL)
    print(f"Tamam: '{name}' kanalı bağlandı, 3 anahtar GitHub'a kaydedildi.")


if __name__ == "__main__":
    main()
