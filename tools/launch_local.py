from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
import webbrowser
directory=Path(__file__).resolve().parents[1]
with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(directory))) as server:
    url=f'http://127.0.0.1:{server.server_address[1]}/index.html'
    print(url,flush=True);print('Keep this window open while using PANDORA. Ctrl+C to stop.',flush=True)
    Timer(0.1,webbrowser.open,args=(url,)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:pass
