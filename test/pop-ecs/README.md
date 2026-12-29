# ECS endpoint header regression

Run `npm test` at the generator root first. The fixture uses the POP RPC
DescribeRegions DSL with one region mapping and the OpenApi.OpenApiUtil
export. It includes only the declarations needed to parse this product.
The snapshot covers the generated client, including its constructor and API.

The generated project references the released AlibabaCloud.OpenApiClient
0.2.4. Its direct Darabonba dependency must satisfy the same 1.0.3 minimum
as that package. Run the published package with the legacy assertion first.
For the candidate, replace only the AlibabaCloud.OpenApiClient reference in
test/output/pop-ecs/core/ecs.csproj with a project reference to the candidate
client.csproj. Rebuild and run the second command without --legacy.

```sh
dotnet build test/pop-ecs/Probe.csproj
node test/pop-ecs/header.js --legacy dotnet test/pop-ecs/bin/Debug/net8.0/Probe.dll
```

The probe sends a signed request with dummy credentials to a loopback server,
checks the decoded request ID and requires exactly one request. The candidate
must report `ep=p`. The legacy check does not require phase-two metadata.

## Post-generation version regression

Use .NET 8 and the Core package or an absolute project reference selected in the generated ecs.csproj.

After generation, run `python3 test/pop-ecs/release.py` at the repository root. The test stages the product in a temporary directory, changes the package version twice and checks the exact pv on loopback HTTP requests without regenerating the client. Repeat with the legacy Core and `--legacy` to require successful requests without a pv field.
