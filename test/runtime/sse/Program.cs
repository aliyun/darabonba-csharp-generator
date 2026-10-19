using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Threading.Tasks;

class Program
{
    static async Task Main(string[] args)
    {
        var client = new SseFixture.Client();
        if (client.Nested().Single() != "first" || await client.ConsumeAsync() != "first" ||
            await client.OuterAsync() != "first" || await client.OrdinaryAsync() != "ordinary")
            throw new Exception("Iterator forwarding or ordinary async call failed.");

        await Check(client.NestedAsync(), "first");
        await Check(client.InstanceAsync(new SseFixture.SourceClient()), "instance");
        await Check(client.ImportedAsync(), "static");
        await Check(client.ForwardAsync(client.NestedAsync()), "first");
        SseContract.IClient contract = new SseContract.Client();
        await Check(contract.ForwardAsync(client.NestedAsync()), "first");

        var legacy = Assembly.LoadFile(Path.GetFullPath(args[0])).GetType("SseFixture.Client");
        if (legacy.GetMethod("NestedAsync") != null || legacy.GetMethod("ConsumeAsync") != null || legacy.GetMethod("OuterAsync") != null ||
            legacy.GetMethod("CallAsyncSSEApi") != null || legacy.GetMethod("OrdinaryAsync") == null ||
            legacy.GetMethod("Nested") == null)
            throw new Exception("net45 must retain synchronous streams and ordinary Task APIs only.");
        Console.WriteLine("SSE generation: netstandard2.0 async calls, interface, early return and net45 API surface passed.");
    }

    static async Task Check(IAsyncEnumerable<string> source, string expected)
    {
        var values = new List<string>();
        await foreach (var value in source)
            values.Add(value);
        if (values.Count != 1 || values[0] != expected)
            throw new Exception("Unexpected stream contents.");
    }
}
