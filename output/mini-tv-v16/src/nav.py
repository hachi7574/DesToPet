from pathlib import Path
import runpy

runpy.run_path(str(Path(__file__).resolve().parents[3] / "index_project.py"))
