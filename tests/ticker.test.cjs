// Execute the existing dashboard script with a minimal DOM, without external requests.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const script = fs.readFileSync(path.join(__dirname, '..', 'homePage.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function fixture() {
    const ids = ['tickerSearchForm','tickerInput','tickerResults','tickerStatus','tickerAlpha','tickerChukul'];
    const nodes = Object.fromEntries(ids.map(id => [id, {
        value: '', hidden: id === 'tickerResults', attrs: {}, events: {}, focused: false,
        addEventListener(type, fn) { this.events[type] = fn; },
        setAttribute(key,val) { this.attrs[key] = val; },
        removeAttribute(key) { delete this.attrs[key]; if (key === 'href') delete this.href; },
        focus() { this.focused = true; }
    }]));
    const document = {body: {style: {}}, querySelectorAll() { return []; }, getElementById(id) { return nodes[id] || null; }};
    const context = {document, URL, setInterval() {}, window: {open() { throw Error('unexpected popup'); }}};
    vm.runInNewContext(script, context);
    const submit = value => {
        nodes.tickerInput.value = value;
        let prevented = false;
        nodes.tickerSearchForm.events.submit({preventDefault() { prevented = true; }});
        assert.equal(prevented, true);
    };
    return {nodes, submit};
}
test('normalizes ticker and builds two explicit URLs without opening tabs', () => {
    const {nodes, submit} = fixture();
    submit('  nhpc ');
    assert.equal(nodes.tickerInput.value, 'NHPC');
    assert.equal(nodes.tickerAlpha.href, 'https://nepsealpha.com/search?q=NHPC');
    assert.equal(nodes.tickerChukul.href, 'https://chukul.com/stock-profile?symbol=NHPC');
    assert.equal(nodes.tickerResults.hidden, false);
    assert.match(nodes.tickerStatus.textContent, /NHPC/);
});
test('supports alphanumeric and permitted punctuation', () => {
    const {nodes, submit} = fixture();
    submit('nmb-d_1.2');
    assert.equal(new URL(nodes.tickerChukul.href).searchParams.get('symbol'), 'NMB-D_1.2');
});
test('rejects malformed text and removes previous navigation targets', () => {
    const {nodes, submit} = fixture();
    for (const invalid of ['ABC&redirect=other', 'A B', '<script>', '', '.ABC', 'X'.repeat(33)]) {
        submit('NHPC');
        submit(invalid);
        assert.equal(nodes.tickerResults.hidden, true);
        assert.equal(nodes.tickerAlpha.href, undefined);
        assert.equal(nodes.tickerChukul.href, undefined);
        assert.equal(nodes.tickerInput.attrs['aria-invalid'], 'true');
        assert.equal(nodes.tickerInput.focused, true);
    }
    submit('NHPC');
    assert.equal(nodes.tickerInput.attrs['aria-invalid'], undefined);
});
test('editing a previously searched ticker hides stale results', () => {
    const {nodes, submit} = fixture();
    submit('NHPC');
    nodes.tickerInput.value = 'NABIL';
    nodes.tickerInput.events.input();
    assert.equal(nodes.tickerResults.hidden, true);
    assert.equal(nodes.tickerAlpha.href, undefined);
    assert.equal(nodes.tickerStatus.textContent, '');
});
test('form has a labelled input, explicit submit, no-JS GET fallback and safe new-tab targets', () => {
    assert.match(html, /<label for="tickerInput"/);
    assert.match(html, /id="tickerSearchForm" action="https:\/\/nepsealpha\.com\/search" method="get"/);
    assert.match(html, /id="tickerInput" name="q"/);
    assert.match(html, /<button type="submit" class="ticker-submit"/);
    assert.match(html, /id="tickerStatus"[^>]*role="status"/);
    assert.match(html, /id="tickerResults"[^>]*hidden/);
    for (const id of ['tickerAlpha', 'tickerChukul']) assert.match(html, new RegExp('id="'+id+'" target="_blank" rel="noopener noreferrer"'));
});
