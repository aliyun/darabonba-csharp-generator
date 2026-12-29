"""Exercise the generated ECS package after release metadata changes."""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent
env = dict(os.environ, NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")


def run(*args, cwd=None):
    subprocess.run(list(map(str, args)), cwd=cwd, env=env, check=True)


def check(version, *args):
    env["ECS_EXPECTED_PV"] = version
    run("node", here / "header.js", *sys.argv[1:], *args)


with tempfile.TemporaryDirectory() as folder:
    temp = Path(folder)
    product = temp / "product"
    shutil.copytree(here.parent / "output/pop-ecs", product,
                    ignore=shutil.ignore_patterns("vendor", "bin", "obj", ".build", ".git"))

    probe = temp / "probe"
    probe.mkdir()
    shutil.copy2(here / "Program.cs", probe / "Program.cs")
    definition = (here / "Probe.csproj").read_text().replace("../output/pop-ecs/", "../product/")
    (probe / "Probe.csproj").write_text(definition)
    proj = product / "core/ecs.csproj"
    xml = proj.read_text()
    for version in ("3.4.5", "3.4.6-beta.1"):
        proj.write_text(re.sub(r"<Version>[^<]*</Version>", "<Version>" + version + "</Version>", xml))
        run("dotnet", "build", "Probe.csproj", "-p:NuGetAudit=false", cwd=probe)
        check(version, "dotnet", probe / "bin/Debug/net8.0/Probe.dll")
