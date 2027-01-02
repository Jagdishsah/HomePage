// Run the actual homepage script with a controlled browser-local clock.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'homePage.js'), 'utf8');

function fixture(initial) {
    let now = initial, tick, greetingWrites = 0, dateWrites = 0;
    const greeting = { set innerHTML(v) { this.value = v; greetingWrites++; } };
    const subtext = { set innerText(v) { this.value = v; dateWrites++; } };
    const nodes = {greetingText: greeting, greetingSubtext: subtext,
        hourHand: {style:{}}, minuteHand: {style:{}}, secondHand: {style:{}}};
    class ClockDate extends Date { constructor() { super(now.getTime()); } }
    const document = {body:{style:{}}, querySelectorAll(){return [];},
        getElementById(id){return nodes[id] || null;}};
    vm.runInNewContext(source, {document, Date:ClockDate,
        setInterval(fn, milliseconds){assert.equal(milliseconds,1000);tick=fn;}});
    return {nodes, change(date){now=date;tick();},
        writes(){return [greetingWrites,dateWrites];}};
}
test('open tab updates greeting and clock when crossing noon', () => {
    const f=fixture(new Date(2027,0,2,11,59,59));
    assert.match(f.nodes.greetingText.value,/Good Morning/);
    f.change(new Date(2027,0,2,12,0,0));
    assert.match(f.nodes.greetingText.value,/Good Afternoon/);
    assert.equal(f.nodes.secondHand.style.transform,'rotate(0deg)');
    f.change(new Date(2027,0,2,17,0,0));
    assert.match(f.nodes.greetingText.value,/Good Evening/);
});
test('open tab updates date after midnight and greeting after sunrise boundary', () => {
    const f=fixture(new Date(2027,0,2,23,59,59));
    assert.match(f.nodes.greetingSubtext.value,/January 2/);
    f.change(new Date(2027,0,3,0,0,0));
    assert.match(f.nodes.greetingSubtext.value,/January 3/);
    assert.match(f.nodes.greetingText.value,/Good Evening/);
    f.change(new Date(2027,0,3,5,0,0));
    assert.match(f.nodes.greetingText.value,/Good Morning/);
});
test('normal clock ticks do not repeatedly rewrite greeting or date', () => {
    const f=fixture(new Date(2027,0,2,9,0,0));
    const before=f.writes();
    f.change(new Date(2027,0,2,9,0,1));
    f.change(new Date(2027,0,2,10,0,0));
    assert.deepEqual(f.writes(),before);
    assert.equal(f.nodes.hourHand.style.transform,'rotate(300deg)');
});
test('resume after multiple days catches up without replaying skipped timer ticks', () => {
    const f=fixture(new Date(2027,0,2,9,0,0));
    f.change(new Date(2027,0,5,15,0,0));
    assert.match(f.nodes.greetingText.value,/Good Afternoon/);
    assert.match(f.nodes.greetingSubtext.value,/January 5/);
});
