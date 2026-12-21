#!/usr/bin/env bash
# Install the habluetooth that the installed Home Assistant names.
#
# pip takes the newest one, and the Bluetooth fixture of
# pytest-homeassistant-custom-component patches names that a newer one can drop. Then
# every real-HA test fails at its setup.
set -euo pipefail
constraints=$(python -c "import importlib.util as u, pathlib as p; print(p.Path(u.find_spec('homeassistant').origin).with_name('package_constraints.txt'))")
pip install -c "$constraints" habluetooth
