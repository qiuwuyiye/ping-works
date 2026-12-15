#!/usr/bin/env python3
"""Run on the Mac: private portal, map and diary forwards, with optional sync."""
import argparse
from http.client import HTTPException
from pathlib import Path
import signal
import sqlite3
import subprocess
import sys
import tempfile
import time


PORTS = (18787, 18766, 18765)


def connect(control):
    args = ["ssh", "-NT", "-M", "-S", str(control),
            "-o", "BatchMode=yes", "-o", "StrictHostKeyChecking=yes",
            "-o", "ExitOnForwardFailure=yes", "-o", "ConnectTimeout=10",
            "-o", "ServerAliveInterval=15", "-o", "ServerAliveCountMax=3"]
    for port in PORTS:
        args.extend(["-L", f"127.0.0.1:{port}:127.0.0.1:{port}"])
    return subprocess.Popen([*args, "abracadabra"])


def run(sync_diary):
    sync = None
    if sync_diary:
        sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "paper-diary"))
        from library import Conflict, Library
        from sync_library import RemoteLibrary, Sync
        sync = Sync(Library(), RemoteLibrary())
    last_error = None
    while True:
        with tempfile.TemporaryDirectory(dir="/tmp") as directory:
            control = Path(directory) / "master"
            ssh = connect(control)
            try:
                while ssh.poll() is None and not control.exists():
                    time.sleep(0.2)
                if ssh.poll() is not None:
                    raise SystemExit("SSH 未能连接或转发端口已被占用，未启动双写。")
                subprocess.run(["ssh", "-S", str(control), "-O", "check", "abracadabra"], check=True)
                print("私有门户 http://127.0.0.1:18787/（Ctrl+C 断开）", flush=True)
                while ssh.poll() is None:
                    if sync:
                        try:
                            count = sync.step()
                            if count is not None:
                                print(f"论文库同步完成：{count} 篇，本机 / 云端版本 {sync.versions}", flush=True)
                            last_error = None
                        except (OSError, HTTPException, sqlite3.Error, ValueError, Conflict) as exc:
                            message = str(exc) if isinstance(exc, Conflict) else f"{type(exc).__name__}，保留两端数据并重试"
                            if message != last_error:
                                print(message, file=sys.stderr, flush=True)
                            last_error = message
                    try:
                        ssh.wait(timeout=3)
                    except subprocess.TimeoutExpired:
                        pass
            finally:
                if ssh.poll() is None:
                    ssh.terminate()
                    ssh.wait(timeout=5)
        print("隧道中断，准备重新连接…", flush=True)
        time.sleep(3)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--sync-diary", action="store_true", help="双向同步本机与私有云端的 Paper Diary")
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    try:
        run(parser.parse_args().sync_diary)
    except KeyboardInterrupt:
        pass
