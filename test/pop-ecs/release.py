"""Build the generated Tea SDK and compare its HTTP headers across releases."""
import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from xml.sax.saxutils import quoteattr

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("master_core", type=Path, help="Path to master OpenAPI csharp/core/client.csproj")
parser.add_argument("--restore-source", type=Path, help="Optional offline NuGet source")
args = parser.parse_args()
here = Path(__file__).resolve().parent
env = dict(os.environ, NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")
master = args.master_core.resolve()
assert master.is_file(), master


def run(*command):
    subprocess.run(list(map(str, command)), env=env, check=True)


def build(project):
    command = ["dotnet", "build", project, "-m:1", "-p:NuGetAudit=false", "-v:q"]
    if args.restore_source:
        command.append("-p:RestoreSources=" + str(args.restore_source.resolve()))
    run(*command)


with tempfile.TemporaryDirectory() as folder:
    root = Path(folder).resolve()
    shutil.copytree(here.parent / "output/pop-ecs/core", root / "product/core",
                    ignore=shutil.ignore_patterns("obj", "bin"))
    probe = root / "probe"
    probe.mkdir()
    shutil.copy2(here / "Program.cs", probe)
    (probe / "Probe.csproj").write_text(
        (here / "Probe.csproj").read_text().replace("../output/pop-ecs/", "../product/"))
    product = root / "product/core/ecs.csproj"
    original = product.read_text()
    for release, legacy in [("3.4.5", True), ("3.4.5", False), ("3.4.6-beta.1", False)]:
        xml, count = re.subn(r"<Version\s*/>|<Version>[^<]*</Version>",
                             "<Version>" + release + "</Version>", original)
        assert count == 1
        if not legacy:
            xml, count = re.subn(
                r'<PackageReference Include="AlibabaCloud.OpenApiClient"[^>]*/>',
                "<ProjectReference Include=" + quoteattr(str(master)) + " />", xml)
            assert count == 1
        product.write_text(xml)
        build(product)  # Compile both shipped target frameworks.
        build(probe / "Probe.csproj")
        command = ["node", here / "header.js"]
        if legacy:
            command.append("--legacy")
            env.pop("ECS_EXPECTED_PV", None)
        else:
            env["ECS_EXPECTED_PV"] = release
        run(*command, "dotnet", probe / "bin/Debug/net8.0/Probe.dll")
