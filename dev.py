#!/usr/bin/env python3
"""
Local dev server with live reload and same-origin grid layout saving.

Usage:
    python3 dev.py
"""

import json
import re
import logging
import threading
import time
import webbrowser
from pathlib import Path

from livereload import Server
from livereload.handlers import ForceReloadHandler, LiveReloadHandler, LiveReloadJSHandler
from livereload.server import LiveScriptInjector
from tornado import escape, web
from tornado.autoreload import add_reload_hook
from tornado.ioloop import IOLoop
from tornado.log import LogFormatter


ROOT = Path(__file__).resolve().parent
GRID_LAYOUT_FILE = ROOT / 'grid-layout.js'
COMP_LAYOUT_FILE = ROOT / 'comp-layout.js'
HOST = '127.0.0.1'
PORT = 5500


def build_comp_layout_source(payload):
    photo_positions = payload.get('photoPositions', {})
    photo_files     = payload.get('photoFiles', {})

    def clean_dict(d):
        return {
            str(int(k)): v.strip()
            for k, v in d.items()
            if str(k).isdigit() and isinstance(v, str) and v.strip()
        }

    photo_zooms = {}
    for k, v in (payload.get('photoZooms') or {}).items():
        if str(k).isdigit() and isinstance(v, (int, float)):
            photo_zooms[str(int(k))] = round(min(max(float(v), 1.0), 3.0), 2)

    export_payload = {
        'photoPositions': clean_dict(photo_positions),
        'photoFiles':     clean_dict(photo_files),
        'photoZooms':     photo_zooms,
    }

    return "window.COMP_LAYOUT = " + json.dumps(export_payload, indent=2) + ";\n"


def build_grid_layout_source(payload):
    order = payload.get('order', [])
    slot_sizes = payload.get('slotSizes', {})
    photo_positions = payload.get('photoPositions', {})

    normalized_slot_sizes = {
        str(int(key)): value
        for key, value in slot_sizes.items()
        if str(key).isdigit() and value in {'normal', 'tall', 'horizontal'}
    }

    export_payload = {
        'order': [value for value in order if isinstance(value, int)],
        'slotSizes': normalized_slot_sizes,
        'photoPositions': {
            str(int(key)): value.strip()
            for key, value in photo_positions.items()
            if str(key).isdigit() and isinstance(value, str) and value.strip()
        },
    }

    return "window.GRID_LAYOUT = " + json.dumps(export_payload, indent=2) + ";\n"


class NoCacheStaticFileHandler(web.StaticFileHandler):
    """Serve files with caching disabled so edits always show on reload."""
    def set_extra_headers(self, path):
        self.set_header('Cache-Control', 'no-store, must-revalidate')


class CompLayoutSaveHandler(web.RequestHandler):
    def set_default_headers(self):
        self.set_header('Cache-Control', 'no-store')

    def options(self):
        self.set_status(204)
        self.finish()

    def post(self):
        try:
            payload = escape.json_decode(self.request.body or b'{}')
        except json.JSONDecodeError:
            self.set_status(400)
            self.write({'error': 'Invalid JSON payload'})
            return

        try:
            COMP_LAYOUT_FILE.write_text(build_comp_layout_source(payload), encoding='utf-8')
        except OSError as error:
            self.set_status(500)
            self.write({'error': f'Failed to write comp layout: {error}'})
            return

        self.set_status(204)
        self.finish()


class GridLayoutSaveHandler(web.RequestHandler):
    def set_default_headers(self):
        self.set_header('Cache-Control', 'no-store')

    def options(self):
        self.set_status(204)
        self.finish()

    def post(self):
        try:
            payload = escape.json_decode(self.request.body or b'{}')
        except json.JSONDecodeError:
            self.set_status(400)
            self.write({'error': 'Invalid JSON payload'})
            return

        try:
            GRID_LAYOUT_FILE.write_text(build_grid_layout_source(payload), encoding='utf-8')
        except OSError as error:
            self.set_status(500)
            self.write({'error': f'Failed to write grid layout: {error}'})
            return

        self.set_status(204)
        self.finish()


def reorder_block(text, block_re, order):
    """Rewrite the lines of one list block in the order given (by photo file)."""
    m = re.search(block_re, text, re.S)
    if not m:
        raise ValueError('photo list not found')
    lines = [l for l in m.group(2).split('\n') if l.strip()]
    by_file = {}
    for line in lines:
        f = re.search(r'photos/digitals/[^"\s`]+', line)
        if f:
            by_file[f.group(0)] = line
    if sorted(by_file) != sorted(order):
        raise ValueError('order does not match the photos in the file')
    body = '\n'.join(by_file[f] for f in order)
    return text[:m.start(2)] + body + text[m.end(2):]


class DigitalsOrderSaveHandler(web.RequestHandler):
    """Arrange Mode on the Digitals page: save the new order into config.js and content.md."""
    def set_default_headers(self):
        self.set_header('Cache-Control', 'no-store')

    def post(self):
        try:
            order = escape.json_decode(self.request.body or b'{}').get('order') or []
            config = ROOT / 'config.js'
            config.write_text(reorder_block(config.read_text(encoding='utf-8'),
                                            r'(  digitals: \[\n)(.*?)(\n  \],)', order), encoding='utf-8')
            content = ROOT / 'content.md'
            try:
                content.write_text(reorder_block(content.read_text(encoding='utf-8'),
                                                 r'(Shown in this order[^\n]*\n(?:[^\n]*\n)*?```\n)(.*?)(\n```)', order),
                                   encoding='utf-8')
            except ValueError:
                pass  # content.md is a human-readable copy; config.js is what the site uses
        except (ValueError, json.JSONDecodeError) as error:
            self.set_status(400)
            self.write({'error': str(error)})
            return
        self.set_status(204)
        self.finish()


class DigitalsPosSaveHandler(web.RequestHandler):
    """Crop Mode on the Digitals page: save one photo's crop (pos) into config.js."""
    def set_default_headers(self):
        self.set_header('Cache-Control', 'no-store')

    def post(self):
        try:
            data = escape.json_decode(self.request.body or b'{}')
            file, pos = data.get('file', ''), data.get('pos', '')
            if not re.fullmatch(r'photos/digitals/[\w.-]+', file) or not re.fullmatch(r'\d{1,3}% \d{1,3}%', pos):
                raise ValueError('bad file or pos')
            config = ROOT / 'config.js'
            text = config.read_text(encoding='utf-8')
            block = re.search(r'(  digitals: \[\n)(.*?)(\n  \],)', text, re.S)
            line_re = re.compile(r'^(\s*\{ file: "' + re.escape(file) + r'")(.*?)( \},?)$', re.M)
            m = line_re.search(block.group(2)) if block else None
            if not m:
                raise ValueError(f'{file} not found in config.js')
            rest = re.sub(r', pos: "[^"]*"', '', m.group(2)) + f', pos: "{pos}"'
            body = block.group(2)[:m.start()] + m.group(1) + rest + m.group(3) + block.group(2)[m.end():]
            config.write_text(text[:block.start(2)] + body + text[block.end(2):], encoding='utf-8')
        except (ValueError, json.JSONDecodeError) as error:
            self.set_status(400)
            self.write({'error': str(error)})
            return
        self.set_status(204)
        self.finish()


def build_live_script():
    return escape.utf8(
        '<script type="text/javascript">(function(){'
        'var s=document.createElement("script");'
        'var port=(window.location.port || (window.location.protocol == "https:" ? 443 : 80));'
        's.src="//"+window.location.hostname+":"+port+"/livereload.js?port="+port;'
        'document.head.appendChild(s);'
        '})();</script>'
    )


def main():
    server = Server()

    for pattern in ['*.html', '*.css', '*.js', 'photos/*']:
        server.watch(pattern)

    channel = logging.StreamHandler()
    channel.setFormatter(LogFormatter())
    logging.getLogger('tornado').addHandler(channel)

    LiveReloadHandler.watcher = server.watcher
    LiveReloadHandler.live_css = True

    live_script = build_live_script()

    class ConfiguredTransform(LiveScriptInjector):
        script = live_script

    app = web.Application(
        handlers=[
            (r'/save-comp-layout', CompLayoutSaveHandler),
            (r'/save-grid-layout', GridLayoutSaveHandler),
            (r'/save-digitals-order', DigitalsOrderSaveHandler),
            (r'/save-digitals-pos', DigitalsPosSaveHandler),
            (r'/livereload', LiveReloadHandler),
            (r'/forcereload', ForceReloadHandler),
            (r'/livereload.js', LiveReloadJSHandler),
            (r'/(.*)', NoCacheStaticFileHandler, {
                'path': str(ROOT),
                'default_filename': 'index.html',
            }),
        ],
        debug=False,
        transforms=[ConfiguredTransform],
    )

    print(f"\n  Dev server running at http://localhost:{PORT}")
    print("  Watching for changes... (Ctrl+C to stop)\n")

    app.listen(PORT, address=HOST)

    def opener():
        time.sleep(1)
        webbrowser.open(f'http://{HOST}:{PORT}')

    threading.Thread(target=opener, daemon=True).start()

    try:
        server.watcher._changes.append(('__livereload__', 2))
        LiveReloadHandler.start_tasks()
        add_reload_hook(lambda: IOLoop.instance().stop())
        IOLoop.instance().start()
        IOLoop.current().close(all_fds=True)
    except KeyboardInterrupt:
        print("Shutting down...")


if __name__ == '__main__':
    main()
