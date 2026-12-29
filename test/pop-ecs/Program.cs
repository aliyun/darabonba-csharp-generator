using System;
using System.Collections.Generic;
using System.Reflection;
using AlibabaCloud.SDK.Ecs20140526;
using AlibabaCloud.SDK.Ecs20140526.Models;
using Config = AlibabaCloud.OpenApiClient.Models.Config;

class Program
{
    public static void Main()
    {
        string endpoint = Environment.GetEnvironmentVariable("ECS_TEST_ENDPOINT");
        if (String.IsNullOrEmpty(endpoint)) throw new InvalidOperationException("run via header.js");
        var client = new Client(CreateConfig(endpoint));
        var version = Environment.GetEnvironmentVariable("ECS_EXPECTED_PV");
        if (!String.IsNullOrEmpty(version))
        {
            var localClient = new Client(CreateConfig(null));
            var field = typeof(AlibabaCloud.OpenApiClient.Client).GetField("_attributeMap",
                BindingFlags.Instance | BindingFlags.NonPublic);
            var attributes = field.GetValue(localClient);
            var metadata = (IDictionary<string, string>)attributes.GetType().GetProperty("Key").GetValue(attributes);
            if (metadata["endpointSource"] != "l" || metadata["productVersion"] != version)
            {
                throw new Exception("unexpected metadata for locally resolved endpoint");
            }
        }
        if (typeof(Client).Assembly.GetName().Version.ToString() != "5.0.2.0")
        {
            throw new Exception("assembly identity changed with the package version");
        }
        var result = client.DescribeRegions(new DescribeRegionsRequest());
        if (result.Body.RequestId != "local-ecs-test") throw new Exception("unexpected response");
        var asyncResult = client.DescribeRegionsAsync(new DescribeRegionsRequest()).GetAwaiter().GetResult();
        if (asyncResult.Body.RequestId != "local-ecs-test") throw new Exception("unexpected async response");
    }

    private static Config CreateConfig(string endpoint)
    {
        return new Config {
            Endpoint = endpoint,
            Protocol = "HTTP",
            RegionId = "cn-hangzhou",
            AccessKeyId = "example",
            AccessKeySecret = "example-secret"
        };
    }
}
