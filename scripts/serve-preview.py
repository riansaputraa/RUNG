"""Serve only the generated preview on this machine."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys


class PreviewServer(ThreadingHTTPServer):
    # Chrome can open several connections while the scripts and styles load.
    request_queue_size = 128


class PreviewFiles(SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_request(self, code='-', size='-'):
        # A Supabase redirect may include a one-time login code.
        path = getattr(self, 'path', '').partition('?')[0]
        self.log_message('%s %s %s %s', self.command, path, code, size)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Referrer-Policy', 'no-referrer')
        super().end_headers()


if __name__ == '__main__':
    react = '--react' in sys.argv
    directory = Path(__file__).resolve().parents[1] / 'tmp' / ('rung-react' if react else 'rung-preview')
    port = 4190 if react else 4175
    if not (directory / 'index.html').is_file():
        raise SystemExit('Jalankan npm run build terlebih dahulu.' if react else 'Jalankan npm run build:preview terlebih dahulu.')
    with PreviewServer(('127.0.0.1', port), partial(PreviewFiles, directory=str(directory))) as server:
        print(f'Pratinjau RUNG di http://127.0.0.1:{port}/', flush=True)
        server.serve_forever()
