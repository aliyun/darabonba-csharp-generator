Run from the generator repository root:

```sh
npm test
dotnet build test/output/sse/core/client.csproj
dotnet build test/output/sse-interface/core/client.csproj
dotnet run --project test/runtime/sse/Smoke.csproj -- test/output/sse/core/bin/Debug/net45/SseFixture.dll
```

The generated libraries retain `netstandard2.0;net45`. Only compatible non-Framework targets enable `DARA_ASYNC_ENUMERABLES_API` and C# 8; targets without native async streams receive `Microsoft.Bcl.AsyncInterfaces`. Ordinary SDKs keep their existing project settings. Existing generated projects receive the same conditional settings on regeneration.

The smoke program runs against the `netstandard2.0` assets and inspects the `net45` API surface. It exercises local, instance and imported static iterator calls, an ordinary `Task` method consuming a stream, interface declarations and early termination. .NET Framework execution still requires Windows or Mono.

OpenAPI's streaming entry point is hand-written as `CallAsyncSSEApi`; generation of the core `@sse` API itself remains synchronous. Product SDK async iterator methods call that entry point and use `await foreach`. Publishing this support requires the corresponding OpenAPI/runtime fixes before updating product dependency versions.

Reference: [AWS v3.7 Core project](https://github.com/aws/aws-sdk-net/blob/aws-sdk-net-v3.7/sdk/src/Core/AWSSDK.Core.NetStandard.csproj) and [Microsoft package compatibility guidance](https://learn.microsoft.com/en-us/dotnet/standard/library-guidance/nuget-package-compatibility-rules).
