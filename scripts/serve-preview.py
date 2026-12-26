"""Serve only the generated preview on this machine."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class PreviewServer(ThreadingHTTPServer):
    # Chrome can open several connections while the scripts and styles load.
    request_queue_size = 128


class PreviewFiles(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    directory = Path(__file__).resolve().parents[1] / 'tmp' / 'rung-preview'
    if not (directory / 'index.html').is_file():
        raise SystemExit('Jalankan npm run build:preview terlebih dahulu.')
    with PreviewServer(('127.0.0.1', 4175), partial(PreviewFiles, directory=str(directory))) as server:
        print('Pratinjau RUNG di http://127.0.0.1:4175/', flush=True)
        server.serve_forever()
