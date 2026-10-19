'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const DSL = require('@darabonba/parser');
const Generator = require('../lib/generator');

describe('async enumerable generation', function () {
  it('guards the complete iterator call chain and updates an existing project idempotently', function () {
    const pkgDir = path.join(__dirname, 'fixtures/sse');
    const outputDir = path.join(__dirname, 'output/sse');
    const pkg = JSON.parse(fs.readFileSync(path.join(pkgDir, 'Darafile')));
    const main = path.join(pkgDir, 'main.dara');
    const generate = () => new Generator({ ...pkg.csharp, pkgDir, outputDir, editable: true })
      .visit(DSL.parse(fs.readFileSync(main, 'utf8'), main));
    generate();
    const core = path.join(outputDir, 'core');
    const client = fs.readFileSync(path.join(core, 'Client.cs'), 'utf8');
    assert(client.includes('IAsyncEnumerable<string> events = CallAsyncSSEApi();'));
    assert(client.includes('IAsyncEnumerable<string> events = source.CallAsyncSSEApi();'));
    assert(client.includes('IAsyncEnumerable<string> events = SourceClient.ValuesAsync();'));
    assert(client.includes('await foreach (var event_ in events)'));
    assert(client.includes('yield break;'));
    assert(client.includes('ForwardAsync(IAsyncEnumerable<string> events)'));
    assert(/#if DARA_ASYNC_ENUMERABLES_API\s+public async Task<string> ConsumeAsync/.test(client));
    assert(/#if DARA_ASYNC_ENUMERABLES_API\s+public async Task<string> OuterAsync/.test(client));
    assert(!/#if DARA_ASYNC_ENUMERABLES_API\s+public async Task<string> OrdinaryAsync/.test(client));
    assert(/#if DARA_ASYNC_ENUMERABLES_API\s+public async Task<string> ImportedConsumerAsync/.test(client));
    assert(/#if DARA_ASYNC_ENUMERABLES_API\s+public async Task<string> InstanceConsumerAsync/.test(client));
    assert(/#if DARA_ASYNC_ENUMERABLES_API\s+public async Task<string> ImportedOuterAsync/.test(client));
    assert(!/#if DARA_ASYNC_ENUMERABLES_API\s+public async Task<string> OrdinaryCycleAsync/.test(client));
    const project = path.join(core, 'client.csproj');
    const first = fs.readFileSync(project, 'utf8');
    generate();
    assert.strictEqual(fs.readFileSync(project, 'utf8'), first);
    assert(first.includes('<TargetFrameworks>netstandard2.0;net45</TargetFrameworks>'));
    assert.strictEqual((first.match(/Include="Microsoft.Bcl.AsyncInterfaces"/g) || []).length, 1);
    assert(first.includes('$(DefineConstants);DARA_ASYNC_ENUMERABLES_API'));
    const interfaceDir = path.join(__dirname, 'output/sse-interface');
    new Generator({ namespace: 'SseContract', outputDir: interfaceDir, packageInfo: { interface: true } })
      .visit(DSL.parse('init(); async function forward(events: asyncIterator[string]): asyncIterator[string] { for (var event : events) { yield event; } }', 'interface.dara'));
    const contract = fs.readFileSync(path.join(interfaceDir, 'core/IClient.cs'), 'utf8');
    assert(contract.includes('IEnumerable<string> Forward(IEnumerable<string> events)'));
    assert(contract.includes('IAsyncEnumerable<string> ForwardAsync(IAsyncEnumerable<string> events)'));

    const fieldAst = DSL.parse('import "./source" Source; type @source = Source init(source: Source) { @source = source; } async function consume(): string { return @source.consumeInstance(); }', main);
    const visitor = Object.create(Generator.prototype);
    visitor.ast = fieldAst;
    const consumer = fieldAst.moduleBody.nodes.find(node => node.type === 'function');
    assert(visitor.usesAsyncEnumerable(consumer));
    fieldAst.depends = new Map([...fieldAst.innerDep].map(([alias, ast]) => [alias, { ast }]));
    fieldAst.innerDep = new Map();
    assert(visitor.usesAsyncEnumerable(consumer));
  });

  it('preserves an existing async interfaces reference and its conditions', function () {
    const generator = Object.create(Generator.prototype);
    generator.hasAsyncEnumerable = true;
    const reference = {
      $: { Include: 'Microsoft.Bcl.AsyncInterfaces', Version: '9.0.0', Condition: "'$(TargetFramework)' == 'netstandard2.0'" },
      ExcludeAssets: ['analyzers']
    };
    const json = { Project: { PropertyGroup: [], ItemGroup: [{
      $: { Condition: "'$(Configuration)' == 'Release'" },
      PackageReference: [reference]
    }] } };
    generator.configureAsyncEnumerables(json);
    assert.strictEqual(json.Project.ItemGroup.length, 1);
    assert.strictEqual(reference.$.Version, '9.0.0');
    assert.deepStrictEqual(reference.ExcludeAssets, ['analyzers']);
    assert(reference.$.Condition.includes("('$(TargetFramework)' == 'netstandard2.0')"));
    assert(reference.$.Condition.includes("!= '.NETFramework'"));
    assert.strictEqual(json.Project.ItemGroup[0].$.Condition, "'$(Configuration)' == 'Release'");
    const first = JSON.stringify(json);
    generator.configureAsyncEnumerables(json);
    assert.strictEqual(JSON.stringify(json), first);

    const generated = { Project: { PropertyGroup: [], ItemGroup: [] } };
    generator.configureAsyncEnumerables(generated);
    const configured = generated.Project.ItemGroup[0].PackageReference[0];
    configured.$.Version = '10.0.0';
    configured.ExcludeAssets = ['analyzers'];
    generator.configureAsyncEnumerables(generated);
    assert.strictEqual(generated.Project.ItemGroup[0].PackageReference[0], configured);
  });

  it('keeps a package manager override when regenerating an existing project', function () {
    const pkgDir = path.join(__dirname, 'fixtures/sse');
    const main = path.join(pkgDir, 'main.dara');
    const outputDir = path.join(__dirname, 'output/sse-package-options');
    const options = { namespace: 'SseFixture', pkgDir, outputDir, editable: true };
    const generate = () => new Generator(options).visit(DSL.parse(fs.readFileSync(main, 'utf8'), main));
    generate();
    options.packageManager = { 'Microsoft.Bcl.AsyncInterfaces': '9.0.0' };
    generate();
    const project = fs.readFileSync(path.join(outputDir, 'core/client.csproj'), 'utf8');
    assert.strictEqual((project.match(/Include="Microsoft.Bcl.AsyncInterfaces"/g) || []).length, 1);
    assert(project.includes('Include="Microsoft.Bcl.AsyncInterfaces" Version="9.0.0"'));
  });
});
