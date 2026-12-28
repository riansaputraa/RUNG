"""Serve only the generated preview on this machine."""
from functools import lru_cache, partial
from gzip import compress
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit
import sys


@lru_cache(maxsize=96)
def asset(path, modified_ns, size):
    # Reuse compression across requests, not across changes to the build.
    data = path.read_bytes()
    zipped = None
    if path.suffix in {'.css', '.js', '.json', '.svg'}:
        zipped = compress(data, compresslevel=4, mtime=0)
    return sha256(data).hexdigest()[:20], zipped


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
        self.send_header('Cache-Control', getattr(self, 'policy', 'no-store'))
        self.send_header('Referrer-Policy', 'no-referrer')
        super().end_headers()

    def send_head(self):
        # A connection may serve multiple GET/HEAD requests. Never cache HTML,
        # sign-in redirects or errors using the preceding asset's policy.
        self.policy = 'no-store'
        path = Path(self.translate_path(self.path))
        if path.suffix not in {'.js', '.css', '.json', '.svg', '.woff2', '.webp', '.mp3'} or not path.is_file():
            return super().send_head()
        stat = path.stat()
        version, zipped = asset(path, stat.st_mtime_ns, stat.st_size)
        etag = f'W/"{version}"'
        versioned = urlsplit(self.path).query == 'v=' + version
        self.policy = 'private, max-age=31536000, immutable' if versioned else 'private, no-cache'
        unchanged = self.headers.get('If-None-Match') == etag
        self.send_response(304 if unchanged else 200)
        self.send_header('ETag', etag)
        if zipped:
            self.send_header('Vary', 'Accept-Encoding')
        if unchanged:
            self.end_headers()
            return None
        self.send_header('Content-Type', self.guess_type(str(path)))
        if zipped and 'gzip' in self.headers.get('Accept-Encoding', '').lower().replace(' ', '').split(','):
            self.send_header('Content-Encoding', 'gzip')
            self.send_header('Content-Length', str(len(zipped)))
            self.end_headers()
            return BytesIO(zipped)
        self.send_header('Content-Length', str(stat.st_size))
        self.end_headers()
        return path.open('rb')


if __name__ == '__main__':
    react = '--react' in sys.argv
    directory = Path(__file__).resolve().parents[1] / 'tmp' / ('rung-react' if react else 'rung-preview')
    port = 4190 if react else 4175
    if not (directory / 'index.html').is_file():
        raise SystemExit('Jalankan npm run build terlebih dahulu.' if react else 'Jalankan npm run build:preview terlebih dahulu.')
    with PreviewServer(('127.0.0.1', port), partial(PreviewFiles, directory=str(directory))) as server:
        print(f'Pratinjau RUNG di http://127.0.0.1:{port}/', flush=True)
        server.serve_forever()
