// This file is auto-generated, don't edit it. Thanks.

using System;
using System.IO;
using System.Collections;
using System.Collections.Generic;
using System.Threading.Tasks;
using Darabonba.Utils;
using _OpenApiClient = AlibabaCloud.OpenApiClient.Client;
using AlibabaCloud.OpenApiClient.Models;
using GatewayClientClient = AlibabaCloud.GatewayPop.Client;
using AlibabaCloud.OpenApiClient;
using AlibabaCloud.SDK.Ecs20140526.Models;
using Darabonba;

namespace AlibabaCloud.SDK.Ecs20140526
{
    public class Client : _OpenApiClient
    {

        public Client(Config config): base(config)
        {
            string endpointSource_ = this._endpoint;
            this._productId = "Ecs";
            GatewayClientClient gatewayClient = new GatewayClientClient();
            this._spi = gatewayClient;
            this._endpointRule = "regional";
            this._endpointMap = new Dictionary<string, string>
            {
                {"cn-hangzhou", "ecs-cn-hangzhou.aliyuncs.com"},
            };
            CheckConfig(config);
            this._endpoint = GetEndpoint("ecs", _regionId, _endpointRule, _network, _suffix, _endpointMap, _endpoint);
            try {
                var uaField_ = typeof(global::AlibabaCloud.OpenApiClient.Client).GetField("_attributeMap",
                    global::System.Reflection.BindingFlags.Instance | global::System.Reflection.BindingFlags.NonPublic | global::System.Reflection.BindingFlags.Public);
                var uaAttributes_ = uaField_ == null ? null : uaField_.GetValue(this);
                var uaKey_ = uaAttributes_ == null ? null : uaAttributes_.GetType().GetProperty("Key");
                var uaMetadata_ = uaKey_ == null ? null : uaKey_.GetValue(uaAttributes_, null) as global::System.Collections.Generic.IDictionary<string, string>;
                if (uaMetadata_ != null && !uaMetadata_.IsReadOnly)
                {
                    uaMetadata_["productVersion"] = "u";
                    var uaProductInfo_ = global::System.Attribute.GetCustomAttribute(typeof(Client).Assembly,
                        typeof(global::System.Reflection.AssemblyInformationalVersionAttribute)) as global::System.Reflection.AssemblyInformationalVersionAttribute;
                    if (uaProductInfo_ != null && !string.IsNullOrEmpty(uaProductInfo_.InformationalVersion))
                    {
                        uaMetadata_["productVersion"] = uaProductInfo_.InformationalVersion;
                    }
                    if (string.IsNullOrEmpty(this._endpoint))
                    {
                        uaMetadata_["endpointSource"] = "u";
                    }
                    else if (this._endpoint != endpointSource_)
                    {
                        uaMetadata_["endpointSource"] = "l";
                    }
                    else
                    {
                        uaMetadata_["endpointSource"] = "p";
                    }
                }
            }
            catch (global::System.MemberAccessException) { }
            catch (global::System.Security.SecurityException) { }
            catch (global::System.Reflection.TargetInvocationException) { }
        }


        public string GetEndpoint(string productId, string regionId, string endpointRule, string network, string suffix, Dictionary<string, string> endpointMap, string endpoint)
        {
            if (!endpoint.IsNull())
            {
                return endpoint;
            }
            if (!endpointMap.IsNull() && !endpointMap.Get(regionId).IsNull())
            {
                return endpointMap.Get(regionId);
            }
            return Utils.GetEndpointRules(productId, regionId, endpointRule, network, suffix);
        }

        /// <term><b>Summary:</b></term>
        /// <summary>
        /// <para>Queries a list of regions based on parameters such as billing method and resource type.</para>
        /// </summary>
        ///
        /// <param name="request">
        /// DescribeRegionsRequest
        /// </param>
        /// <param name="runtime">
        /// runtime options for this request RuntimeOptions
        /// </param>
        ///
        /// <returns>
        /// DescribeRegionsResponse
        /// </returns>
        public DescribeRegionsResponse DescribeRegionsWithOptions(DescribeRegionsRequest request, Darabonba.Models.RuntimeOptions runtime)
        {
            request.Validate();
            Dictionary<string, object> query = new Dictionary<string, object>(){};
            if (!request.AcceptLanguage.IsNull())
            {
                query["AcceptLanguage"] = request.AcceptLanguage;
            }
            if (!request.InstanceChargeType.IsNull())
            {
                query["InstanceChargeType"] = request.InstanceChargeType;
            }
            if (!request.OwnerAccount.IsNull())
            {
                query["OwnerAccount"] = request.OwnerAccount;
            }
            if (!request.OwnerId.IsNull())
            {
                query["OwnerId"] = request.OwnerId;
            }
            if (!request.ResourceOwnerAccount.IsNull())
            {
                query["ResourceOwnerAccount"] = request.ResourceOwnerAccount;
            }
            if (!request.ResourceOwnerId.IsNull())
            {
                query["ResourceOwnerId"] = request.ResourceOwnerId;
            }
            if (!request.ResourceType.IsNull())
            {
                query["ResourceType"] = request.ResourceType;
            }
            OpenApiRequest req = new OpenApiRequest
            {
                Query = Utils.Query(query),
            };
            Params params_ = new Params
            {
                Action = "DescribeRegions",
                Version = "2014-05-26",
                Protocol = "HTTPS",
                Pathname = "/",
                Method = "POST",
                AuthType = "AK",
                Style = "RPC",
                ReqBodyType = "formData",
                BodyType = "json",
            };
            return Darabonba.Model.ToObject<DescribeRegionsResponse>(CallApi(params_, req, runtime));
        }

        /// <term><b>Summary:</b></term>
        /// <summary>
        /// <para>Queries a list of regions based on parameters such as billing method and resource type.</para>
        /// </summary>
        ///
        /// <param name="request">
        /// DescribeRegionsRequest
        /// </param>
        /// <param name="runtime">
        /// runtime options for this request RuntimeOptions
        /// </param>
        ///
        /// <returns>
        /// DescribeRegionsResponse
        /// </returns>
        public async Task<DescribeRegionsResponse> DescribeRegionsWithOptionsAsync(DescribeRegionsRequest request, Darabonba.Models.RuntimeOptions runtime)
        {
            request.Validate();
            Dictionary<string, object> query = new Dictionary<string, object>(){};
            if (!request.AcceptLanguage.IsNull())
            {
                query["AcceptLanguage"] = request.AcceptLanguage;
            }
            if (!request.InstanceChargeType.IsNull())
            {
                query["InstanceChargeType"] = request.InstanceChargeType;
            }
            if (!request.OwnerAccount.IsNull())
            {
                query["OwnerAccount"] = request.OwnerAccount;
            }
            if (!request.OwnerId.IsNull())
            {
                query["OwnerId"] = request.OwnerId;
            }
            if (!request.ResourceOwnerAccount.IsNull())
            {
                query["ResourceOwnerAccount"] = request.ResourceOwnerAccount;
            }
            if (!request.ResourceOwnerId.IsNull())
            {
                query["ResourceOwnerId"] = request.ResourceOwnerId;
            }
            if (!request.ResourceType.IsNull())
            {
                query["ResourceType"] = request.ResourceType;
            }
            OpenApiRequest req = new OpenApiRequest
            {
                Query = Utils.Query(query),
            };
            Params params_ = new Params
            {
                Action = "DescribeRegions",
                Version = "2014-05-26",
                Protocol = "HTTPS",
                Pathname = "/",
                Method = "POST",
                AuthType = "AK",
                Style = "RPC",
                ReqBodyType = "formData",
                BodyType = "json",
            };
            return Darabonba.Model.ToObject<DescribeRegionsResponse>(await CallApiAsync(params_, req, runtime));
        }

        /// <term><b>Summary:</b></term>
        /// <summary>
        /// <para>Queries a list of regions based on parameters such as billing method and resource type.</para>
        /// </summary>
        ///
        /// <param name="request">
        /// DescribeRegionsRequest
        /// </param>
        ///
        /// <returns>
        /// DescribeRegionsResponse
        /// </returns>
        public DescribeRegionsResponse DescribeRegions(DescribeRegionsRequest request)
        {
            Darabonba.Models.RuntimeOptions runtime = new Darabonba.Models.RuntimeOptions();
            return DescribeRegionsWithOptions(request, runtime);
        }

        /// <term><b>Summary:</b></term>
        /// <summary>
        /// <para>Queries a list of regions based on parameters such as billing method and resource type.</para>
        /// </summary>
        ///
        /// <param name="request">
        /// DescribeRegionsRequest
        /// </param>
        ///
        /// <returns>
        /// DescribeRegionsResponse
        /// </returns>
        public async Task<DescribeRegionsResponse> DescribeRegionsAsync(DescribeRegionsRequest request)
        {
            Darabonba.Models.RuntimeOptions runtime = new Darabonba.Models.RuntimeOptions();
            return await DescribeRegionsWithOptionsAsync(request, runtime);
        }

    }
}
