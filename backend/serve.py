import sys
import threading

import uvicorn

server = uvicorn.Server(
    uvicorn.Config(
        "backend.main:app", host="127.0.0.1", port=int(sys.argv[1]), access_log=False
    )
)


def watch():
    sys.stdin.buffer.read()
    server.should_exit = True


threading.Thread(target=watch, daemon=True).start()
server.run()
