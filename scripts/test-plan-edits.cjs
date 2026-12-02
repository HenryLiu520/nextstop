const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const demo = join(__dirname, '../product/demo');
const html = readFileSync(join(demo, 'index.html'), 'utf8');
const inlineScript = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function demoClient() {
  const storage = new Map();
  const inputs = {
    aStart: { value: '13:06' },
    aEnd: { value: '13:21' },
    main: {},
    sheet: { style: {} },
    veil: { style: {} },
  };
  const context = vm.createContext({
    document: {
      getElementById: (id) => inputs[id] ?? null,
      querySelectorAll: () => [],
    },
    location: { search: '', protocol: 'http:', port: '5175' },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
    URLSearchParams,
  });
  context.window = context;
  vm.runInContext(readFileSync(join(demo, 'personal-state.js'), 'utf8'), context);
  vm.runInContext(inlineScript.replace('buildWeek();\nrender();', 'render = () => {}; toast = () => {};'), context);
  return { ...context.__agent, context };
}

test('button add preserves an exact 15-minute study and undo restores the prior plan', () => {
  const { context, runTool } = demoClient();
  const before = runTool('read_plan').stops.length;

  vm.runInContext('doAdd()', context);
  const added = runTool('read_plan').stops.find((stop) => stop.start === '13:06');
  assert.equal(added.end, '13:21');
  assert.equal(runTool('add_stop', { start: '13:30', end: '13:44' }).error, 'study requires 15 minutes');

  assert.equal(runTool('undo').ok, true);
  assert.equal(runTool('read_plan').stops.length, before);
});

test('rejected changes and failed batches leave time, place and rejection history intact', () => {
  const { context, runCalls, runTool } = demoClient();
  const before = JSON.stringify(runTool('read_plan'));
  const results = runCalls('Change study, then run into lunch', [
    { name: 'change_stop', args: { stop: 2, place: 'kb315' } },
    { name: 'change_stop', args: { stop: 2, end: '12:20', label: 'Overlap' } },
  ]);

  assert.equal(results[1].result.error, 'that time is taken');
  assert.equal(JSON.stringify(runTool('read_plan')), before);
  assert.equal(context.NextStopPersonal.load().rejections.length, 0);
  assert.equal(runTool('toString').error, 'unknown tool');
});

test('a study swap records and undoes the signed-in local profile rejection', () => {
  const { context, runTool } = demoClient();
  context.localStorage.setItem('ec.user', JSON.stringify({ username: 'student' }));

  assert.equal(runTool('change_stop', { stop: 2, place: 'kb315' }).ok, true);
  assert.equal(context.NextStopPersonal.load().rejections.length, 0);
  assert.equal(context.NextStopPersonal.load('student').rejections[0].weight, 0.5);

  assert.equal(runTool('undo').ok, true);
  assert.equal(context.NextStopPersonal.load('student').rejections.length, 0);
});

test('fixed classes can be skipped, but cannot be moved or cancelled', () => {
  const { runTool } = demoClient();
  assert.equal(runTool('change_stop', { stop: 4, shift: 15 }).error, 'fixed class');
  assert.equal(runTool('cancel_stop', { stop: 4 }).error, 'fixed class');
  assert.equal(runTool('skip_class', { stop: 4 }).ok, true);
  assert.equal(runTool('add_stop', { start: '14:02', end: '14:18' }).ok, true);
});
