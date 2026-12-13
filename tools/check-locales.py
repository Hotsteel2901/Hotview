#!/usr/bin/env python3
"""Verify localized Android resources exist and use the same format arguments."""
import re
import xml.etree.ElementTree as ET
from pathlib import Path

folder = Path(__file__).resolve().parent.parent / "android/app/src/main/res"
placeholder = re.compile(r"(?<!%)%(?!%)(?:(\d+)\$)?([-+# ,(0]*)(?:\d+)?(?:\.\d+)?([a-zA-Z])")

def read(path):
    return {el.attrib["name"]: "".join(el.itertext()) for el in ET.parse(path).getroot() if el.tag == "string"}

def arguments(text):
    result = []
    index = 0
    for match in placeholder.finditer(text):
        position, _, kind = match.groups()
        if position is None:
            index += 1
        result.append((int(position) if position is not None else index, kind))
    return sorted(result)

default = read(folder / "values/strings.xml")
for path in sorted(folder.glob("values-*/strings.xml")):
    current = read(path)
    missing, extra = default.keys() - current.keys(), current.keys() - default.keys()
    mismatch = [key for key in default.keys() & current.keys() if arguments(default[key]) != arguments(current[key])]
    assert not (missing or extra or mismatch), (path.parent.name, sorted(missing), sorted(extra), sorted(mismatch))
    print(f"PASS {path.parent.name}: {len(current)} keys, format arguments match")
for vector in sorted((folder / "drawable").glob("*.xml")):
    ET.parse(vector)
print("PASS drawable XML well-formed")
