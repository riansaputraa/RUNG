"""R22 contract for the local preview, with no real account or network."""
from functools import partial
from gzip import decompress
from hashlib import sha256
from http.client import HTTPConnection
from pathlib import Path
from runpy import run_path
from tempfile import TemporaryDirectory
from threading import Thread


def check(client, root):
    def get(path, status=200, **headers):
        client.request('GET', path, headers=headers)
        response = client.getresponse()
        assert response.status == status, (path, response.status)
        return response.headers, response.read()

    (root / 'index.html').write_text('RUNG', encoding='utf8')
    script = root / 'app.js'
    script.write_bytes(b'const lesson = 1;')
    version = sha256(script.read_bytes()).hexdigest()[:20]
    url = '/app.js?v=' + version
    headers, data = get(url, **{'Accept-Encoding': 'gzip, deflate'})
    assert 'immutable' in headers['Cache-Control']
    assert headers['Vary'] == 'Accept-Encoding'
    assert headers['Content-Encoding'] == 'gzip' and decompress(data) == script.read_bytes()
    assert get('/?code=sample')[0]['Cache-Control'] == 'no-store'
    assert get('/missing.js', 404)[0]['Cache-Control'] == 'no-store'
    validate = {'If-None-Match': headers['ETag']}
    assert get('/app.js', 304, **validate)[1] == b''
    script.write_bytes(b'const lesson = 22;')
    headers, data = get(url, **validate)
    assert headers['Cache-Control'] == 'private, no-cache' and data == script.read_bytes()
    assert headers['ETag'] != validate['If-None-Match']
    assert get('/app.js', **{'Accept-Encoding': 'gzip;q=0'})[1] == data


preview = run_path('scripts/serve-preview.py')
with TemporaryDirectory() as folder:
    handler = partial(preview['PreviewFiles'], directory=folder)
    with preview['PreviewServer'](('127.0.0.1', 0), handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        client = HTTPConnection('127.0.0.1', server.server_port, timeout=5)
        try:
            check(client, Path(folder))
        finally:
            client.close()
            server.shutdown()
print('Lulus gzip, validasi cache, perubahan aset dan halaman tanpa cache.')
