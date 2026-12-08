"""Local RC browser-test server with capacity for parallel asset requests."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os


class RCServer(ThreadingHTTPServer):
    request_queue_size = 128


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    os.chdir(Path(__file__).resolve().parents[2])
    RCServer(("127.0.0.1", 8765), QuietHandler).serve_forever()
