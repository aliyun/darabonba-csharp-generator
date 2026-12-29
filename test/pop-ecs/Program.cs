using System;
using AlibabaCloud.SDK.Ecs20140526;
using AlibabaCloud.SDK.Ecs20140526.Models;
using Config = AlibabaCloud.OpenApiClient.Models.Config;

class Program
{
    public static void Main()
    {
        string endpoint = Environment.GetEnvironmentVariable("ECS_TEST_ENDPOINT");
        if (String.IsNullOrEmpty(endpoint)) throw new InvalidOperationException("run via header.js");
        var client = new Client(new Config {
            Endpoint = endpoint,
            Protocol = "HTTP",
            RegionId = "cn-hangzhou",
            AccessKeyId = "example",
            AccessKeySecret = "example-secret"
        });
        var result = client.DescribeRegions(new DescribeRegionsRequest());
        if (result.Body.RequestId != "local-ecs-test") throw new Exception("unexpected response");
    }
}
