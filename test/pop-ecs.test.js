'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { parse } = require('@darabonba/parser');
const { parse: project } = require('../lib/helper');
const Generator = require('../lib/generator');

const fixture = path.join(__dirname, 'fixtures/pop-ecs');
const main = path.join(fixture, 'main.tea');
const output = path.join(__dirname, 'output/pop-ecs');
const expected = path.join(__dirname, 'expected/pop-ecs/core');
const pkg = JSON.parse(fs.readFileSync(path.join(fixture, 'Teafile'), 'utf8'));

function generate(dir, source) {
  const generator = new Generator({
    ...pkg.csharp,
    libraries: pkg.libraries,
    releases: pkg.releases,
    pkgDir: fixture,
    packageManager: { Tea: '1.1.3' },
    outputDir: dir
  });
  generator.visit(parse(source, main));
}

describe('Tea 1.x ECS DescribeRegions', function () {
  it('generates the product client and the MSBuild version target', function () {
    const source = fs.readFileSync(main, 'utf8');
    generate(output, source);
    for (const file of ['Client.cs', 'ecs.csproj']) {
      const actual = fs.readFileSync(path.join(output, 'core', file), 'utf8');
      assert.strictEqual(actual.replace(/[ \t]+$/gm, ''), fs.readFileSync(path.join(expected, file), 'utf8'));
    }
  });

  it('preserves the packaged version expression and adds the target once', function () {
    const dir = path.join(output, 'preserved');
    const source = fs.readFileSync(main, 'utf8');
    generate(dir, source);
    const file = path.join(dir, 'core/ecs.csproj');
    const xml = fs.readFileSync(file, 'utf8').replace('<Version/>',
      '<Version Condition="\'$(Configuration)\' == \'Release\'">$(SdkVersion)</Version>');
    fs.writeFileSync(file, xml);
    generate(dir, source);
    const result = project(fs.readFileSync(file, 'utf8')).Project;
    assert.deepStrictEqual(result.PropertyGroup[0].Version, [{
      _: '$(SdkVersion)',
      $: { Condition: "'$(Configuration)' == 'Release'" }
    }]);
    assert.strictEqual(result.Target.filter(target => target.$.Name === 'DarabonbaProductVersion').length, 1);
  });

  it('avoids names already used by DSL constructor locals', function () {
    const dir = path.join(output, 'locals');
    const source = fs.readFileSync(main, 'utf8').replace('super(config);',
      'super(config);\n  var uaInitialEndpoint_ = config.endpoint;');
    generate(dir, source);
    assert(fs.readFileSync(path.join(dir, 'core/Client.cs'), 'utf8').includes('string _uaInitialEndpoint_ = this._endpoint;'));
  });
});
