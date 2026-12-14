"""Instala as dependências de teste, inclusive o frontend do Home Assistant.

O pytest-homeassistant-custom-component não traz o pacote do frontend, mas a
integração depende de `frontend` e `panel_custom`. A versão certa é a que o
próprio Home Assistant instalado declara no manifesto do frontend.
"""

from __future__ import annotations

import importlib
import importlib.util
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent


def pip(*args: str) -> None:
    """Roda o pip do mesmo Python."""
    subprocess.run([sys.executable, "-m", "pip", "install", *args], check=True)


def main() -> None:
    """Instala tudo o que os testes precisam."""
    pip("-r", str(ROOT / "requirements_test.txt"))
    importlib.invalidate_caches()
    spec = importlib.util.find_spec("homeassistant")
    if spec is None or spec.origin is None:
        sys.exit("homeassistant não foi instalado")
    manifest = Path(spec.origin).parent / "components" / "frontend" / "manifest.json"
    requirements = json.loads(manifest.read_text())["requirements"]
    pip(*requirements)


if __name__ == "__main__":
    main()
