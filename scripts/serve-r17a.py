"""Local design review. Expose only the prototype and its public RUNG dependencies."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DESIGN = ROOT / 'design' / 'r17a'
LIVE = ROOT / 'rung' / 'dist'
FILES = {'/' + name: DESIGN / name for name in (
    'index.html', 'app.js', 'data.js', 'tokens.css', 'glass.css'
)}
FILES['/'] = DESIGN / 'index.html'
for name in ('icons.js', 'lessons.js', 'vocab.js', 'chapter-data.js', 'lesson-checks.js',
             'sentence.js', 'sentence.css', 'assets/jakarta.woff2', 'assets/profile.svg',
             'assets/rung.svg', 'assets/london.webp', 'assets/topics.webp'):
    FILES['/rung/dist/' + name] = LIVE / name

TYPES = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
         '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.webp': 'image/webp'}


class DesignServer(ThreadingHTTPServer):
    # Several browser sizes may request all prototype assets at once.
    request_queue_size = 128


class Preview(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def do_GET(self):
        path = FILES.get(urlsplit(self.path).path)
        if not path:
            self.send_error(404)
            return
        data = path.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', TYPES[path.suffix])
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(data)


if __name__ == '__main__':
    server = DesignServer(('127.0.0.1', 4187), Preview)
    print('R17A http://127.0.0.1:4187/', flush=True)
    server.serve_forever()
