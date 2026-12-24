"""Rebuild both V16 variants from the local input meshes and viewer sources."""
import os
from pathlib import Path
import subprocess
import sys

SRC = Path(__file__).resolve().parent

def run(*args, log=None):
    print("Running", *args, flush=True)
    if log is None:
        subprocess.run(args, check=True, cwd=SRC)
    else:
        with (SRC / log).open("w", encoding="utf8") as out:
            subprocess.run(args, check=True, cwd=SRC, stdout=out)

def main():
    if not __debug__ or os.getenv("PYTHONOPTIMIZE"):
        raise RuntimeError("Enable Python assertions for geometry checks")
    os.environ["PYTHONUTF8"] = "1"
    for sku in ("FDM", "SLA"):
        run(sys.executable, "design.py", sku, log=sku+".log")
        for line in (SRC / (sku+".log")).read_text("utf8").splitlines():
            if (line.startswith("hit ") or "False" in line or
                    ("slide " in line and float(line.split()[-1]) != 0)):
                raise RuntimeError(f"{sku}: {line}")
        if sku == "FDM":
            run(sys.executable, "samples.py", sku)
        run("node", "build.cjs", sku)
        run("node", "test.cjs", sku, log=sku+"-view.log")
        run(sys.executable, "verify16.py", sku, log=sku+"-check.log")
    run(sys.executable, "deliver.py")

if __name__ == "__main__":
    main()
