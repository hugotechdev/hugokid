const assert = require('node:assert/strict');
const test = require('node:test');
const Assessment = require('../app/src/main/assets/www/js/assessment.js');

function play(profile, decide) {
  const session = Assessment.create(profile);
  for (let index=0; index<session.range.total; index++) {
    const item = session.pickNext(() => 0.31);
    assert.equal(session.pickNext(), item);
    const answer = decide(index) ? item.answer : item.choices.find(option => option.label !== item.answer).label;
    assert.equal(session.answer(item.id, 'invalid'), false);
    assert.equal(session.answer(item.id, answer), true);
    assert.equal(session.answer(item.id, answer), false);
  }
  assert.equal(session.pickNext(), null);
  return session;
}

test('placement pools have unique identities and a single valid answer', () => {
  const items=Assessment.pools.flat();
  assert.equal(items.length, 194);
  assert.equal(new Set(items.map(item => item.id)).size, items.length);
  for (const pool of Assessment.pools) {
    assert.equal(new Set(pool.map(item => item.prompt)).size, pool.length);
    for (const item of pool) {
      assert.equal(new Set(item.choices.map(option => option.label)).size, 3);
      assert.equal(item.choices.filter(option => option.label === item.answer).length, 1);
    }
  }
});

test('each age stays within its age and class bounds, including boundary and mismatched profiles', () => {
  for (const age of [null, ...Array.from({length:12}, (_, index) => index + 2)]) {
    for (const [tier, grade] of [...Assessment.levels, 'unknown'].entries()) {
      const profile={age,grade};
      const range=Assessment.startingPoint(profile);
      if (range.profileReview) {
        assert.throws(() => Assessment.create(profile), /profile needs review/);
        continue;
      }
      for (const pattern of [() => true, () => false, index => index > 0, index => index%2 === 0]) {
        const session=play(profile,pattern);
        const {attempts}=session;
        const result=session.results();
        assert.equal(attempts[0].tier,range.anchor);
        assert.equal(new Set(attempts.map(item => item.id)).size,range.total);
        assert.ok(result.confidence >= 0 && result.confidence <= 100);
        assert.ok(attempts.every(item => item.tier >= range.lower && item.tier <= range.upper && Math.abs(item.tier-range.anchor)<=1));
        if (range.early) {
          assert.ok(attempts.every(item => item.tier <= 2));
          assert.deepEqual(new Set(attempts.map(item => item.topic)),new Set(Assessment.earlyTopics));
        } else {
          assert.ok(attempts.every(item => item.tier >= 3 && (tier > 9 || Math.abs(item.tier-tier)<=1)));
          assert.equal(attempts.filter(item => item.subject === 'math').length,4);
        }
      }
    }
  }
  assert.equal(Assessment.startingPoint({age:8,grade:'Awali - Middle Class'}).anchor,1);
  assert.equal(Assessment.startingPoint({age:5,grade:'Darasa la 1'}).upper,2);
  assert.equal(Assessment.startingPoint({age:6,grade:'Darasa la 5'}).profileReview,true);
});

test('a miss lowers the next item and two consecutive correct answers are needed to step up', () => {
  const profile={age:4,grade:'Middle Class'};
  const recovered=play(profile,index=>index>0);
  assert.deepEqual(recovered.attempts.map(item=>item.tier),[1,0,0,1,1,2]);
  const strong=play(profile,()=>true);
  assert.deepEqual(strong.attempts.map(item=>item.tier),[1,1,2,2,2,2]);
  assert.ok(strong.results().confidence > recovered.results().confidence);
  assert.equal(play(profile,()=>false).results().confidence,0);
});
