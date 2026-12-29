// This file is auto-generated, don't edit it. Thanks.

using System;
using System.IO;
using System.Collections;
using System.Collections.Generic;
using System.Threading.Tasks;
using Darabonba.Utils;
using _OpenApiClient = AlibabaCloud.OpenApiClient.Client;
using AlibabaCloud.OpenApiClient.Models;

namespace AlibabaCloud.Example
{
    public class Client : _OpenApiClient
    {

        public Client(Config config): base(config)
        {
            string endpointSource_ = this._endpoint;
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


    }
}

