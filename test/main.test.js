'use strict';

const path = require('path');
const fs = require('fs');
const assert = require('assert');
const expect = require('expect.js');

const DSL = require('@darabonba/parser');

let Generator = require('../lib/generator');

const fixturesDir = path.join(__dirname, 'fixtures');
const outputDir = path.join(__dirname, 'output');

function compareDirectories(expectedDir, outputDir, moduleName) {
  const expectedFiles = fs.readdirSync(expectedDir);
  const outputFiles = fs.readdirSync(outputDir);
  for (let fileName of expectedFiles) {
    // 忽略core/Properties目录的比较
    if (fileName === 'Properties' || fileName === 'bin' || fileName === 'obj') {
      continue;
    }
    if (!outputFiles.includes(fileName)) {
      console.log(`Module ${moduleName} missing file: ${fileName}`);
      assert.ok(false);
    }
    const expectedPath = path.join(outputDir, fileName);
    const actualPath = path.join(expectedDir, fileName);
    const expectedStat = fs.statSync(expectedPath);
    const actualStat = fs.statSync(actualPath);

    if (expectedStat.isDirectory() && actualStat.isDirectory()) {
      compareDirectories(expectedPath, actualPath, moduleName);
    }
    else if (expectedStat.isFile() && actualStat.isFile()) {
      const expectedContent = fs.readFileSync(expectedPath, 'utf8');
      const acutalContent = fs.readFileSync(actualPath, 'utf8');
      assert.deepStrictEqual(acutalContent, expectedContent);
    }
  }
}

function check(moduleName, options = {}) {
  let mainFilePath;
  if (!options.daraName) {
    mainFilePath = fs.existsSync(path.join(fixturesDir, moduleName, 'main.tea')) ? path.join(fixturesDir, moduleName, 'main.tea') : path.join(fixturesDir, moduleName, 'main.dara');
  } else {
    mainFilePath = fs.existsSync(path.join(fixturesDir, moduleName, options.daraName)) ? path.join(fixturesDir, moduleName, options.daraName) : '';
  }
  const moduleOutputDir = path.join(outputDir, moduleName);
  const generator = new Generator({
    outputDir: moduleOutputDir,
    ...options
  });
  const dsl = fs.readFileSync(mainFilePath, 'utf8');
  const ast = DSL.parse(dsl, mainFilePath);
  generator.visit(ast);

  compareDirectories(path.join(__dirname, `expected/${moduleName}`), path.join(__dirname, `output/${moduleName}`), moduleName);
}

function generateOpenApi(outputName, releases, packageInfo, source) {
  const pkgDir = path.join(fixturesDir, 'openapi');
  const mainFilePath = path.join(pkgDir, 'main.dara');
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
  const moduleOutputDir = path.join(outputDir, outputName);
  const generator = new Generator({
    outputDir: moduleOutputDir,
    pkgDir,
    libraries: pkg.libraries,
    releases,
    packageInfo,
    ...pkg.csharp
  });
  const ast = DSL.parse(source || fs.readFileSync(mainFilePath, 'utf8'), mainFilePath);
  generator.visit(ast);
  return fs.readFileSync(path.join(moduleOutputDir, 'core/Client.cs'), 'utf8');
}

function generateNonOpenApi(outputName, releases, packageInfo) {
  const pkgDir = path.join(fixturesDir, 'function');
  const mainFilePath = path.join(pkgDir, 'main.dara');
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile'), 'utf8'));
  const moduleOutputDir = path.join(outputDir, outputName);
  const generator = new Generator({
    outputDir: moduleOutputDir,
    pkgDir,
    releases,
    packageInfo,
    ...pkg.csharp
  });
  const ast = DSL.parse(fs.readFileSync(mainFilePath, 'utf8'), mainFilePath);
  generator.visit(ast);
  return fs.readFileSync(path.join(moduleOutputDir, 'core/Client.cs'), 'utf8');
}

describe('new Generator', function () {
  it('add builtin should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/builtin/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('builtin', {
      pkgDir: path.join(__dirname, 'fixtures/builtin'),
      libraries: pkg.libraries,
      exec: false,
      ...pkg.csharp,
      editable: true,
    });
  });

  it('typedef should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/typedef/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('typedef', {
      pkgDir: path.join(__dirname, 'fixtures/typedef'),
      libraries: pkg.libraries,
      exec: false,
      ...pkg.csharp,
      editable: true
    });
  });

  it('exception should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/exception/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('exception', {
      pkgDir: path.join(__dirname, 'fixtures/exception'),
      libraries: pkg.libraries,
      exec: true,
      ...pkg.csharp,
      editable: false
    });
  });

  it('alias should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/alias/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('alias', {
      pkgDir: path.join(__dirname, 'fixtures/alias'),
      libraries: pkg.libraries,
      exec: true,
      ...pkg.csharp,
      editable: false
    });
  });

  it('multi dara should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/multi/tea/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);

    check('multi', {
      pkgDir: path.join(__dirname, 'fixtures/multi/tea'),
      libraries: pkg.libraries,
      exec: true,
      ...pkg.csharp,
      editable: true,
      daraName: 'tea/sdk.dara'
    });
  });

  it('must pass in outputDir', function () {
    assert.throws(function () {
      new Generator({});
    }, function (err) {
      assert.deepStrictEqual(err.message, '`option.outputDir` should not empty');
      return true;
    });
  });

  it('one model should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/model/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('model', {
      pkgDir: path.join(__dirname, 'fixtures/model'),
      ...pkg.csharp
    });
  });

  it('complex model should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/complexModel/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('complexModel', {
      pkgDir: path.join(__dirname, 'fixtures/complexModel'),
      libraries: pkg.libraries,
      ...pkg.csharp,
      editable: 1
    });
  });

  it('one api should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/api/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('api', {
      libraries: pkg.libraries,
      pkgDir: path.join(__dirname, 'fixtures/api'),
      ...pkg.csharp,
    });
  });

  it('one function should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/function/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('function', {
      pkgDir: path.join(__dirname, 'fixtures/function'),
      ...pkg.csharp
    });
  });

  it('statements should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/statements/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('statements', {
      pkgDir: path.join(__dirname, 'fixtures/statements'),
      libraries: pkg.libraries,
      ...pkg.csharp
    });
  });

  it('import should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/import/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('import', {
      pkgDir: path.join(__dirname, 'fixtures/import'),
      libraries: pkg.libraries,
      ...pkg.csharp,
      editable: false
    });
  });

  it('complex should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/complex/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('complex', {
      pkgDir: path.join(__dirname, 'fixtures/complex'),
      libraries: pkg.libraries,
      ...pkg.csharp,
      editable: 1
    });
    const generated = fs.readFileSync(path.join(outputDir, 'complex/core/Client.cs'), 'utf8');
    assert.ok(!generated.includes('productVersion'));
    assert.ok(!generated.includes('endpointSource'));
  });

  it('Visitor should keep internal version helpers off the public prototype', function () {
    const internalHelpers = [
      'getUserAgentTemporaryName',
      'getUserAgentConfigSource',
      'visitUserAgentMetadata',
      'getPreservedProjectProperty',
      'hasPreservedProjectProperty',
      'isValidNuGetVersion',
      'getReleaseVersion',
      'getProductVersion'
    ];
    internalHelpers.forEach(name => {
      assert.strictEqual(Object.prototype.hasOwnProperty.call(Generator.prototype, name), false, name);
    });
  });

  it('OpenAPI products should keep historical cores and avoid Gateway SPI type references', function () {
    const dir = path.join(outputDir, 'openapi-legacy-core');
    const pkgDir = path.join(dir, 'input');
    const source = path.join(fixturesDir, 'openapi');
    const pkg = JSON.parse(fs.readFileSync(path.join(source, 'Darafile'), 'utf8'));
    const library = path.join(pkgDir, 'libraries');
    fs.mkdirSync(library, { recursive: true });
    for (const file of ['Darafile', 'main.dara', '.libraries.json', 'libraries/openapi.dara']) {
      fs.copyFileSync(path.join(source, file), path.join(pkgDir, file));
    }
    const core = JSON.parse(fs.readFileSync(path.join(source, 'libraries/Darafile'), 'utf8'));
    core.version = '0.1.14';
    core.releases.csharp = 'AlibabaCloud.OpenApiClient:0.1.14';
    fs.writeFileSync(path.join(library, 'Darafile'), JSON.stringify(core));
    const generator = new Generator({
      outputDir: dir, pkgDir, libraries: pkg.libraries, releases: pkg.releases,
      packageInfo: { name: 'legacy', version: '1.2.3' }, ...pkg.csharp
    });
    const dsl = 'import OpenApi;\nextends OpenApi;\ninit(uaMetadata_: OpenApi.Config) { super(uaMetadata_); }';
    generator.visit(DSL.parse(dsl, path.join(pkgDir, 'main.dara')));
    const generated = fs.readFileSync(path.join(dir, 'core/Client.cs'), 'utf8');
    const project = fs.readFileSync(path.join(dir, 'core/legacy.csproj'), 'utf8');
    assert.ok(project.includes('Include="AlibabaCloud.OpenApiClient" Version="0.1.14"'));
    assert.ok(!/\.\s*_attributeMap\b|AlibabaCloud\.GatewaySpi/.test(generated));
    assert.ok(generated.includes('var _uaMetadata_ ='));
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
  });

  it('OpenAPI subclasses should emit phase2 metadata after the base call', function () {
    const generated = generateOpenApi('openapi', { csharp: 'AlibabaCloud.Example:1.2.3' });
    assert.strictEqual(generated, fs.readFileSync(path.join(__dirname, 'expected/openapi/core/Client.cs'), 'utf8'));
    assert.ok(generated.includes(': base(config)'));
    assert.ok(generated.indexOf(': base(config)') < generated.indexOf('uaMetadata_["productVersion"]'));
    assert.ok(!generated.includes('this._attributeMap'));
    assert.ok(!generated.includes('AlibabaCloud.GatewaySpi'));
    assert.ok(generated.includes('GetField("_attributeMap"'));
    assert.ok(generated.includes('GetProperty("Key")'));
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(generated.includes('string endpointSource_ = this._endpoint;'));
    assert.ok(generated.includes('else if (this._endpoint != endpointSource_)'));
    assert.ok(generated.includes('uaMetadata_["endpointSource"] = "p";'));
    assert.ok(generated.includes('if (string.IsNullOrEmpty(this._endpoint))'));
    assert.ok(generated.includes('uaMetadata_["endpointSource"] = "l";'));
    assert.ok(generated.includes('uaMetadata_["endpointSource"] = "u";'));
  });

  it('OpenAPI subclasses should prefer the actual package project version', function () {
    const generated = generateOpenApi('openapi-package-version',
      { csharp: 'AlibabaCloud.Example:1.2.3' }, { name: 'ecs', version: '4.5.6' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(path.join(outputDir, 'openapi-package-version/core/ecs.csproj'), 'utf8');
    assert.ok(project.includes('<Version>4.5.6</Version>'));
    assert.ok(project.includes('<_Parameter1>$(PackageVersion)</_Parameter1>'));
    assert.strictEqual(project.split('Name="DarabonbaProductVersion"').length, 2);
  });

  it('OpenAPI subclasses should use unknown product version without a release', function () {
    const generated = generateOpenApi('openapi-no-release', {});
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(!generated.includes('uaMetadata_["productVersion"] = "0.0.1";'));
  });

  it('OpenAPI subclasses should support constructors without parameters', function () {
    const generated = generateOpenApi('openapi-zero-params', { csharp: 'AlibabaCloud.Example:1.2.3' }, undefined,
      'import OpenApi;\nextends OpenApi;\ninit() { super(new OpenApi.Config{}); }');
    assert.ok(generated.includes('public Client()'));
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(generated.includes('if (string.IsNullOrEmpty(this._endpoint))'));
    assert.ok(!generated.includes('config.Endpoint'));
  });

  it('OpenAPI subclasses should locate Config by type and escape its identifier', function () {
    const generated = generateOpenApi('openapi-multi-params', { csharp: 'AlibabaCloud.Example:1.2.3' }, undefined,
      'import OpenApi;\nextends OpenApi;\ninit(hint: string, model: OpenApi.Config) { super(model); }');
    assert.ok(generated.includes('public Client(string hint, Config model_): base(model_)'));
    assert.ok(generated.includes('string endpointSource_ = this._endpoint;'));
    assert.ok(!generated.includes('hint.Endpoint'));
    assert.ok(!generated.includes('model.Endpoint'));
  });

  it('OpenAPI subclasses should read endpoint metadata from the Config passed to base', function () {
    const generated = generateOpenApi('openapi-two-configs', { csharp: 'AlibabaCloud.Example:1.2.3' }, undefined,
      'import OpenApi;\nextends OpenApi;\ninit(ignored: OpenApi.Config, used: OpenApi.Config) { super(used); }');
    assert.ok(generated.includes('public Client(Config ignored, Config used): base(used)'));
    assert.ok(generated.includes('string endpointSource_ = this._endpoint;'));
    assert.ok(!generated.includes('ignored.Endpoint'));
  });

  it('OpenAPI subclasses should mark a local endpoint assigned after the base call', function () {
    const generated = generateOpenApi('openapi-local-endpoint', { csharp: 'AlibabaCloud.Example:1.2.3' }, undefined,
      'import OpenApi;\nextends OpenApi;\ntype @endpoint = string;\ninit(config: OpenApi.Config) { super(config); @endpoint = config.endpoint; @endpoint = "local.example"; }');
    const provided = 'string endpointSource_ = this._endpoint;';
    const assignment = 'this._endpoint = "local.example";';
    assert.ok(generated.includes(provided));
    assert.ok(generated.indexOf(provided) < generated.indexOf(assignment));
    assert.ok(generated.includes('else if (this._endpoint != endpointSource_)'));
  });

  it('OpenAPI subclasses should compare the final endpoint with the parent snapshot', function () {
    const generated = generateOpenApi('openapi-product-shape', { csharp: 'AlibabaCloud.Example:1.2.3' }, undefined,
      'import OpenApi;\nextends OpenApi;\ntype @endpoint = string\ntype @regionId = string\ntype @endpointRule = string\ntype @network = string\ntype @suffix = string\ntype @endpointMap = map[string]string\ninit(config: OpenApi.Config) { super(config); @endpoint = getEndpoint(\'ecs\', @regionId, @endpointRule, @network, @suffix, @endpointMap, @endpoint); }\nfunction getEndpoint(productId: string, regionId: string, endpointRule: string, network: string, suffix: string, endpointMap: map[string]string, endpoint: string): string { return endpoint; }');
    assert.ok(generated.includes('string endpointSource_ = this._endpoint;'));
    assert.ok(generated.includes('this._endpoint != endpointSource_'));
    assert.ok(generated.includes('uaMetadata_["endpointSource"] = "p";'));
  });

  it('OpenAPI subclasses should cover no-super, snapshot collisions and preserved project versions', function () {
    const noSuper = generateOpenApi('openapi-no-super', { csharp: 'AlibabaCloud.Example:1.2.3' }, undefined,
      'import OpenApi;\nextends OpenApi;\ninit() {}');
    assert.ok(noSuper.includes('uaMetadata_["endpointSource"] = "l";'));

    const collision = generateOpenApi('openapi-source-collision', { csharp: 'AlibabaCloud.Example:1.2.3' }, undefined,
      'import OpenApi;\nextends OpenApi;\ninit(endpointSource_: OpenApi.Config) { super(endpointSource_); }');
    assert.ok(collision.includes('string _endpointSource_ = this._endpoint;'));

    const outputName = 'openapi-existing-project-version';
    const projectDir = path.join(outputDir, outputName, 'core');
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.mkdirSync(projectDir, { recursive: true });
    fs.writeFileSync(projectPath, '<Project><PropertyGroup><Version>9.8.7</Version></PropertyGroup><ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup></Project>');
    const preserved = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:1.2.3' }, { name: 'ecs' });
    assert.ok(preserved.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(fs.readFileSync(projectPath, 'utf8').includes('<Version>9.8.7</Version>'));

    const overridden = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:1.2.3' }, { name: 'ecs', version: '4.5.6' });
    assert.ok(overridden.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(fs.readFileSync(projectPath, 'utf8').includes('<Version>4.5.6</Version>'));
  });

  it('OpenAPI subclasses should use a preserved project PackageVersion', function () {
    const outputName = 'openapi-existing-pack-version';
    const projectDir = path.join(outputDir, outputName, 'core');
    if (fs.existsSync(path.join(outputDir, outputName))) {
      fs.rmdirSync(path.join(outputDir, outputName), { recursive: true });
    }
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version>1.2.3</Version>
    <PackageVersion>9.9.9</PackageVersion>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:1.2.3' }, { name: 'ecs' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<PackageVersion>9.9.9</PackageVersion>'));
    assert.ok(project.includes('<Version>1.2.3</Version>'));
  });

  it('OpenAPI subclasses should use the last duplicate Version', function () {
    const duplicateOutput = 'openapi-duplicate-project-version';
    const duplicateDir = path.join(outputDir, duplicateOutput);
    if (fs.existsSync(duplicateDir)) {
      fs.rmdirSync(duplicateDir, { recursive: true });
    }
    const duplicateProjectDir = path.join(duplicateDir, 'core');
    fs.mkdirSync(duplicateProjectDir, { recursive: true });
    const duplicateProjectPath = path.join(duplicateProjectDir, 'ecs.csproj');
    fs.writeFileSync(duplicateProjectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version>1.2.3</Version>
  </PropertyGroup>
  <PropertyGroup>
    <Version>7.8.9</Version>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
    const duplicate = generateOpenApi(duplicateOutput,
      { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
    assert.ok(duplicate.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(!duplicate.includes('uaMetadata_["productVersion"] = "1.2.3";'));

  });

  it('OpenAPI subclasses should use VersionPrefix when Version is absent', function () {
    const prefixOutput = 'openapi-project-version-prefix';
    const prefixDir = path.join(outputDir, prefixOutput);
    if (fs.existsSync(prefixDir)) {
      fs.rmdirSync(prefixDir, { recursive: true });
    }
    const prefixProjectDir = path.join(prefixDir, 'core');
    fs.mkdirSync(prefixProjectDir, { recursive: true });
    fs.writeFileSync(path.join(prefixProjectDir, 'ecs.csproj'), `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <VersionPrefix>6.7.8</VersionPrefix>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
    const prefix = generateOpenApi(prefixOutput,
      { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
    assert.ok(prefix.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(!prefix.includes('uaMetadata_["productVersion"] = "2.3.4";'));
  });

  it('OpenAPI subclasses should combine VersionPrefix and VersionSuffix', function () {
    const outputName = 'openapi-project-version-suffix';
    const outputPath = path.join(outputDir, outputName);
    if (fs.existsSync(outputPath)) {
      fs.rmdirSync(outputPath, { recursive: true });
    }
    const projectDir = path.join(outputPath, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <VersionPrefix>6.7.8</VersionPrefix>
    <VersionSuffix>beta.1</VersionSuffix>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName,
      { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<VersionPrefix>6.7.8</VersionPrefix>'));
    assert.ok(project.includes('<VersionSuffix>beta.1</VersionSuffix>'));
  });

  it('OpenAPI subclasses should evaluate only deterministic project conditions', function () {
    const cases = [
      { name: 'false', condition: '\'$(Configuration)\' == \'DoesNotExist\'', version: '1.2.3', conditional: '7.8.9', expected: '1.2.3' },
      { name: 'reverse', condition: 'false', version: '7.8.9', conditional: '1.2.3', expected: '7.8.9', elementCondition: true },
      { name: 'true', condition: '\'$(Configuration)\' == \'Release\'', version: '1.2.3', conditional: '7.8.9', expected: '7.8.9' },
      { name: 'release-lowercase', condition: '\'$(Configuration)\' == \'release\'', version: '1.2.3', conditional: '7.8.9', expected: '7.8.9' },
      { name: 'debug', condition: '\'$(Configuration)\' == \'Debug\'', version: '1.2.3', conditional: '7.8.9', expected: '1.2.3' },
      { name: 'constant-true', condition: 'true', version: '1.2.3', conditional: '7.8.9', expected: '7.8.9' },
      { name: 'not-equal', condition: '\'$(Configuration)\' != \'DoesNotExist\'', version: '1.2.3', conditional: '7.8.9', expected: '7.8.9' },
      { name: 'unknown', condition: '\'$(CustomConfiguration)\' == \'DoesNotExist\'', version: '1.2.3', conditional: '7.8.9', expected: 'u' }
    ];
    cases.forEach(testCase => {
      const outputName = `openapi-project-condition-${testCase.name}`;
      const outputPath = path.join(outputDir, outputName);
      if (fs.existsSync(outputPath)) {
        fs.rmdirSync(outputPath, { recursive: true });
      }
      const projectDir = path.join(outputPath, 'core');
      fs.mkdirSync(projectDir, { recursive: true });
      const projectPath = path.join(projectDir, 'ecs.csproj');
      const groupCondition = testCase.elementCondition ? '' : ` Condition="${testCase.condition}"`;
      const elementCondition = testCase.elementCondition ? ` Condition="${testCase.condition}"` : '';
      fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version>${testCase.version}</Version>
  </PropertyGroup>
  <PropertyGroup${groupCondition}>
    <Version${elementCondition}>${testCase.conditional}</Version>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
      const generated = generateOpenApi(outputName,
        { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
      assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'), testCase.name);
    });
  });

  it('OpenAPI subclasses should preserve conditions during Version writeback', function () {
    const cases = [
      { name: 'debug-group', condition: 'Debug', location: 'group', expected: '4.5.6' },
      { name: 'release-group', condition: 'Release', location: 'group', expected: '7.8.9' },
      { name: 'release-lowercase-group', condition: 'release', location: 'group', expected: '7.8.9' },
      { name: 'unknown-group', condition: 'Custom', location: 'group', expected: 'u' },
      { name: 'debug-element', condition: 'Debug', location: 'element', expected: '4.5.6' },
      { name: 'release-element', condition: 'Release', location: 'element', expected: '7.8.9' },
      { name: 'release-lowercase-element', condition: 'release', location: 'element', expected: '7.8.9' },
      { name: 'unknown-element', condition: 'Custom', location: 'element', expected: 'u' }
    ];
    cases.forEach(testCase => {
      const outputName = `openapi-version-writeback-condition-${testCase.name}`;
      const outputPath = path.join(outputDir, outputName);
      if (fs.existsSync(outputPath)) {
        fs.rmdirSync(outputPath, { recursive: true });
      }
      const projectDir = path.join(outputPath, 'core');
      fs.mkdirSync(projectDir, { recursive: true });
      const projectPath = path.join(projectDir, 'ecs.csproj');
      const condition = testCase.condition === 'Custom' ?
        '\'$(CustomConfiguration)\' == \'DoesNotExist\'' : `'$(Configuration)' == '${testCase.condition}'`;
      const rootVersion = testCase.location === 'element' ?
        `<Version Condition="${condition}">3.2.1</Version>` : '';
      const conditionalGroup = testCase.location === 'group' ?
        `<PropertyGroup Condition="${condition}"><Version>3.2.1</Version></PropertyGroup>` : '';
      fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <VersionPrefix>4.5.6</VersionPrefix>
    ${rootVersion}
  </PropertyGroup>
  ${conditionalGroup}
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
      const generated = generateOpenApi(outputName,
        { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs', version: '7.8.9' });
      assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'), testCase.name);
      const project = fs.readFileSync(projectPath, 'utf8');
      const versions = project.match(/<Version\b[^>]*>[^<]*<\/Version>/g) || [];
      assert.strictEqual(versions.length, 1, testCase.name);
      assert.ok(project.includes(`Condition="${condition}"`), testCase.name);
      assert.ok(versions[0].includes('>7.8.9</Version>'), testCase.name);
      assert.ok(project.includes('<VersionPrefix>4.5.6</VersionPrefix>'), testCase.name);
      assert.ok(!project.includes('>3.2.1</Version>'), testCase.name);
    });
  });

  it('OpenAPI subclasses should preserve same-group conditioned Version elements', function () {
    const outputName = 'openapi-version-writeback-multiple-conditioned-elements';
    const outputPath = path.join(outputDir, outputName);
    if (fs.existsSync(outputPath)) {
      fs.rmdirSync(outputPath, { recursive: true });
    }
    const projectDir = path.join(outputPath, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    const debugCondition = '\'$(Configuration)\' == \'Debug\'';
    const releaseCondition = '\'$(Configuration)\' == \'release\'';
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version Condition="${debugCondition}">3.2.1</Version>
    <Version Condition="${releaseCondition}">5.6.7</Version>
    <VersionPrefix>4.5.6</VersionPrefix>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName,
      { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs', version: '7.8.9' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    const versions = project.match(/<Version\b[^>]*>[^<]*<\/Version>/g) || [];
    assert.strictEqual(versions.length, 2);
    assert.ok(versions[0].includes(`Condition="${debugCondition}"`));
    assert.ok(versions[1].includes(`Condition="${releaseCondition}"`));
    versions.forEach(version => assert.ok(version.includes('>7.8.9</Version>')));
    assert.ok(project.includes('<VersionPrefix>4.5.6</VersionPrefix>'));
  });

  it('should preserve MSBuild Version expressions in OpenAPI and non-OpenAPI projects', function () {
    const cases = [
      { name: 'openapi', generate: generateOpenApi, productVersion: 'u' },
      { name: 'non-openapi', generate: generateNonOpenApi }
    ];
    cases.forEach(testCase => {
      const outputName = `msbuild-version-expression-${testCase.name}`;
      const outputPath = path.join(outputDir, outputName);
      if (fs.existsSync(outputPath)) {
        fs.rmdirSync(outputPath, { recursive: true });
      }
      const projectDir = path.join(outputPath, 'core');
      fs.mkdirSync(projectDir, { recursive: true });
      const projectPath = path.join(projectDir, 'ecs.csproj');
      fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version>3.2.1</Version>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
      const generated = testCase.generate(outputName,
        { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs', version: '$(SdkVersion)' });
      if (testCase.productVersion) {
        assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
      }
      const project = fs.readFileSync(projectPath, 'utf8');
      assert.ok(project.includes('<Version>$(SdkVersion)</Version>'), testCase.name);
      assert.ok(!project.includes('<Version>3.2.1</Version>'), testCase.name);
    });
  });

  it('OpenAPI subclasses should align package version with configured Version writeback', function () {
    const outputName = 'openapi-configured-version-writeback';
    const outputPath = path.join(outputDir, outputName);
    if (fs.existsSync(outputPath)) {
      fs.rmdirSync(outputPath, { recursive: true });
    }
    const projectDir = path.join(outputPath, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:1.2.3' }, {
      name: 'ecs', version: '9.8.7', property: { Version: '4.5.6' }
    });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<Version>9.8.7</Version>'));
    assert.ok(!project.includes('<Version>4.5.6</Version>'));
  });

  it('OpenAPI subclasses should ignore configured properties without a writeback group', function () {
    const outputName = 'openapi-project-no-root-namespace';
    const outputPath = path.join(outputDir, outputName);
    if (fs.existsSync(outputPath)) {
      fs.rmdirSync(outputPath, { recursive: true });
    }
    const projectDir = path.join(outputPath, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version>1.2.3</Version>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, {
      name: 'ecs', property: { PackageVersion: '4.5.6' }
    });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<Version>1.2.3</Version>'));
    assert.ok(!project.includes('<PackageVersion>4.5.6</PackageVersion>'));
  });

  it('OpenAPI subclasses should derive a version instead of overwriting an empty Version with a prefix', function () {
    const outputName = 'openapi-version-prefix-writeback';
    const projectDir = path.join(outputDir, outputName, 'core');
    if (fs.existsSync(path.join(outputDir, outputName))) {
      fs.rmdirSync(path.join(outputDir, outputName), { recursive: true });
    }
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version></Version>
    <VersionPrefix>6.7.8</VersionPrefix>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName,
      { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<Version></Version>') || project.includes('<Version />') || project.includes('<Version/>'));
    assert.ok(project.includes('<VersionPrefix>6.7.8</VersionPrefix>'));
    assert.ok(!project.includes('<Version>2.3.4</Version>'));
  });

  it('OpenAPI subclasses should use the final PackageVersion after configured writeback', function () {
    const outputName = 'openapi-final-pack-version-after-writeback';
    const outputPath = path.join(outputDir, outputName);
    if (fs.existsSync(outputPath)) {
      fs.rmdirSync(outputPath, { recursive: true });
    }
    const projectDir = path.join(outputPath, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
  </PropertyGroup>
  <PropertyGroup>
    <PackageVersion>6.7.8</PackageVersion>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, {
      name: 'ecs', property: { PackageVersion: '4.5.6' }
    });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<PackageVersion>4.5.6</PackageVersion>'));
    assert.ok(project.includes('<PackageVersion>6.7.8</PackageVersion>'));
  });

  it('OpenAPI subclasses should use the final VersionPrefix after configured writeback', function () {
    const outputName = 'openapi-final-version-prefix-after-writeback';
    const outputPath = path.join(outputDir, outputName);
    if (fs.existsSync(outputPath)) {
      fs.rmdirSync(outputPath, { recursive: true });
    }
    const projectDir = path.join(outputPath, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
  </PropertyGroup>
  <PropertyGroup>
    <VersionPrefix>6.7.8</VersionPrefix>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, {
      name: 'ecs', property: { VersionPrefix: '4.5.6' }
    });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<VersionPrefix>4.5.6</VersionPrefix>'));
    assert.ok(project.includes('<VersionPrefix>6.7.8</VersionPrefix>'));
  });

  it('OpenAPI subclasses should use the final VersionSuffix after configured writeback', function () {
    const cases = [
      { outputName: 'openapi-final-version-suffix-after-writeback', finalSuffix: 'beta.2', expected: '6.7.8-beta.2' },
      { outputName: 'openapi-final-version-suffix-cleared-after-writeback', finalSuffix: '', expected: '6.7.8' }
    ];
    cases.forEach(testCase => {
      const outputPath = path.join(outputDir, testCase.outputName);
      if (fs.existsSync(outputPath)) {
        fs.rmdirSync(outputPath, { recursive: true });
      }
      const projectDir = path.join(outputPath, 'core');
      fs.mkdirSync(projectDir, { recursive: true });
      const projectPath = path.join(projectDir, 'ecs.csproj');
      fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
  </PropertyGroup>
  <PropertyGroup>
    <VersionPrefix>6.7.8</VersionPrefix>
    <VersionSuffix>${testCase.finalSuffix}</VersionSuffix>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
      const generated = generateOpenApi(testCase.outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, {
        name: 'ecs', property: { VersionSuffix: 'alpha.1' }
      });
      assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
      const project = fs.readFileSync(projectPath, 'utf8');
      assert.ok(project.includes('<VersionSuffix>alpha.1</VersionSuffix>'));
      if (testCase.finalSuffix) {
        assert.ok(project.includes(`<VersionSuffix>${testCase.finalSuffix}</VersionSuffix>`));
      } else {
        assert.ok(project.includes('<VersionSuffix></VersionSuffix>') || project.includes('<VersionSuffix />') || project.includes('<VersionSuffix/>'));
      }
    });
  });

  it('OpenAPI subclasses should preserve a plain existing empty Version', function () {
    const outputName = 'openapi-plain-existing-empty-version';
    const outputPath = path.join(outputDir, outputName);
    if (fs.existsSync(outputPath)) {
      fs.rmdirSync(outputPath, { recursive: true });
    }
    const projectDir = path.join(outputPath, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version></Version>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<Version></Version>') || project.includes('<Version />') || project.includes('<Version/>'));
    assert.ok(!project.includes('<Version>2.3.4</Version>'));
  });

  it('OpenAPI subclasses should preserve MSBuild-derived versions and Release overrides', function () {
    const outputName = 'openapi-msbuild-release-pack';
    const projectDir = path.join(outputDir, outputName, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version>1.2.3</Version>
  </PropertyGroup>
  <PropertyGroup Condition="'$(Configuration)' == 'Release'">
    <Version>7.8.9</Version>
    <PackageVersion>9.9.9</PackageVersion>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
  });

  it('OpenAPI subclasses should preserve an empty Version derived from prefix and suffix', function () {
    const outputName = 'openapi-msbuild-derived-version';
    const projectDir = path.join(outputDir, outputName, 'core');
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version></Version>
    <VersionPrefix>6.7.8</VersionPrefix>
    <VersionSuffix>beta.1</VersionSuffix>
  </PropertyGroup>
  <ItemGroup><PackageReference Include="Darabonba" Version="1.0.0" /></ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, { name: 'ecs' });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(project.includes('<Version></Version>') || project.includes('<Version />') || project.includes('<Version/>'));
    assert.ok(project.includes('<VersionPrefix>6.7.8</VersionPrefix>'));
    assert.ok(project.includes('<VersionSuffix>beta.1</VersionSuffix>'));
    assert.ok(!project.includes('<Version>2.3.4</Version>'));
  });

  it('OpenAPI subclasses should not write an invalid configured package version', function () {
    const outputName = 'openapi-invalid-package-version';
    const projectDir = path.join(outputDir, outputName, 'core');
    if (fs.existsSync(path.join(outputDir, outputName))) {
      fs.rmdirSync(path.join(outputDir, outputName), { recursive: true });
    }
    fs.mkdirSync(projectDir, { recursive: true });
    const projectPath = path.join(projectDir, 'ecs.csproj');
    fs.writeFileSync(projectPath, `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <RootNamespace>AlibabaCloud.Example</RootNamespace>
    <AssemblyName>AlibabaCloud.Example</AssemblyName>
    <Version>9.8.7</Version>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Darabonba" Version="1.0.0" />
  </ItemGroup>
</Project>`);
    const generated = generateOpenApi(outputName, { csharp: 'AlibabaCloud.Example:2.3.4' }, {
      name: 'ecs', version: '2147483648.0.0'
    });
    const project = fs.readFileSync(projectPath, 'utf8');
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(project.includes('<Version>9.8.7</Version>'));
    assert.ok(!project.includes('2147483648.0.0'));

    const empty = generateOpenApi('openapi-invalid-package-version-empty',
      { csharp: 'AlibabaCloud.Example:2.3.4' }, { version: '2147483648.0.0' });
    const emptyProject = fs.readFileSync(path.join(outputDir,
      'openapi-invalid-package-version-empty/core/client.csproj'), 'utf8');
    assert.ok(empty.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(emptyProject.includes('<Version/>'));
    assert.ok(!emptyProject.includes('2147483648.0.0'));
    assert.ok(!emptyProject.includes('<Version>2.3.4</Version>'));
  });

  it('OpenAPI subclasses should use the effective NuGet PackageVersion', function () {
    const generated = generateOpenApi('openapi-pack-version', { csharp: 'AlibabaCloud.Example:1.2.3' }, {
      name: 'ecs',
      version: '9.8.7',
      property: { PackageVersion: '4.5.6' }
    });
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const project = fs.readFileSync(path.join(outputDir, 'openapi-pack-version/core/ecs.csproj'), 'utf8');
    assert.ok(project.includes('<PackageVersion>4.5.6</PackageVersion>'));
    assert.ok(project.includes('<Version>9.8.7</Version>'));
    const customVersion = generateOpenApi('openapi-custom-version', { csharp: 'AlibabaCloud.Example:1.2.3' }, {
      name: 'ecs', property: { Version: '6.7.8' }
    });
    assert.ok(customVersion.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    const customProject = fs.readFileSync(path.join(outputDir, 'openapi-custom-version/core/ecs.csproj'), 'utf8');
    assert.ok(customProject.includes('<Version>6.7.8</Version>'));
  });

  it('OpenAPI subclasses should share valid NuGet releases and never write invalid fallbacks', function () {
    const releaseOutput = 'openapi-release-project-version';
    const releaseOutputDir = path.join(outputDir, releaseOutput);
    if (fs.existsSync(releaseOutputDir)) {
      fs.rmdirSync(releaseOutputDir, { recursive: true });
    }
    const generated = generateOpenApi(releaseOutput, { csharp: 'AlibabaCloud.Example:2.3.4' });
    const project = fs.readFileSync(path.join(releaseOutputDir, 'core/client.csproj'), 'utf8');
    assert.ok(generated.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
    assert.ok(project.includes('<Version>2.3.4</Version>'));

    ['1.2.3.4', '2.3.4-beta.1+build.5', '2147483647.0.0'].forEach((version, index) => {
      const validOutput = path.join(outputDir, `openapi-valid-release-${index}`);
      if (fs.existsSync(validOutput)) {
        fs.rmdirSync(validOutput, { recursive: true });
      }
      const valid = generateOpenApi(`openapi-valid-release-${index}`, { csharp: `AlibabaCloud.Example:${version}` });
      const validProject = fs.readFileSync(path.join(validOutput, 'core/client.csproj'), 'utf8');
      assert.ok(valid.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'));
      assert.ok(validProject.includes(`<Version>${version}</Version>`));
    });

    ['^1.2.3', '~1.2.3', '1.0.0 || 2.0.0', '*', 'latest', 'not a version',
      '2147483648.0.0', '1.2147483648.0', '1.0.2147483648'].forEach((version, index) => {
      const invalidOutput = path.join(outputDir, `openapi-invalid-release-${index}`);
      if (fs.existsSync(invalidOutput)) {
        fs.rmdirSync(invalidOutput, { recursive: true });
      }
      const invalid = generateOpenApi(`openapi-invalid-release-${index}`, { csharp: `AlibabaCloud.Example:${version}` });
      const invalidProject = fs.readFileSync(path.join(invalidOutput, 'core/client.csproj'), 'utf8');
      const invalidAssembly = fs.readFileSync(path.join(invalidOutput, 'core/Properties/AssemblyInfo.cs'), 'utf8');
      assert.ok(invalid.includes('["productVersion"] = uaProductInfo_.InformationalVersion;'), version);
      assert.ok(invalidProject.includes('<Version/>'), version);
      assert.ok(!invalidProject.includes(`<Version>${version}</Version>`), version);
      assert.ok(invalidAssembly.includes('AssemblyVersion("0.0.1.0")'), version);
      assert.ok(!invalidAssembly.includes(version), version);
    });
  });

  it('comment should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/comment/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('comment', {
      pkgDir: path.join(__dirname, 'fixtures/comment'),
      libraries: pkg.libraries,
      ...pkg.csharp,
      editable: 'test-other'
    });
  });

  it('tea should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/tea/Teafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('tea', {
      pkgDir: path.join(__dirname, 'fixtures/tea'),
      libraries: pkg.libraries,
      ...pkg.csharp,
      editable: 'true'
    });
  });

  it('noOption should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/noOption/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    //const mainFilePath = path.join(fixturesDir, 'noOption', 'main.dara');
    const moduleOutputDir = path.join(outputDir, 'noOption');
    expect(() => {
      new Generator({
        outputDir: moduleOutputDir,
        ...{
          pkgDir: path.join(__dirname, 'fixtures/noOption'),
          libraries: pkg.libraries,
          ...pkg.csharp
        }
      });
    }).to.throwException(function (e) { // get the exception object
      expect(e.message).to.be(`Darafile -> csharp -> namespace should not empty, please add csharp option into Darafile.
      example:
        "csharp": {
          "namespace": "NameSpace",
          "className": "Client"
        }`);
    });
  });

  it('console should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/console/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('console', {
      pkgDir: path.join(__dirname, 'fixtures/tea'),
      libraries: pkg.libraries,
      exec: true,
      ...pkg.csharp,
      editable: true
    });
  });

  it('csporj should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/csproj/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('csproj', {
      pkgDir: path.join(__dirname, 'fixtures/csproj'),
      libraries: pkg.libraries,
      exec: true,
      ...pkg.csharp,
      editable: true
    });
  });

  // .Value \n model 重名等测试
  it('value should ok', function () {
    const pkgContent = fs.readFileSync(path.join(__dirname, 'fixtures/value/Darafile'), 'utf8');
    const pkg = JSON.parse(pkgContent);
    check('value', {
      pkgDir: path.join(__dirname, 'fixtures/value'),
      libraries: pkg.libraries,
      exec: true,
      ...pkg.csharp,
      editable: true
    });
  });
});
