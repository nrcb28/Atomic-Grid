const test=require('node:test');
const assert=require('node:assert/strict');
const P=require('../app/src/main/assets/performance.js');
test('valid Rust result identifies selected native backend',()=>assert.deepEqual(P.nativeOrJS([1,2],()=>"[1,2]",'Rust'),{values:[1,2],backend:'Rust'}));
test('invalid Rust result falls back to JS',()=>assert.deepEqual(P.nativeOrJS([1,2],()=>"[1,3]",'Rust'),{values:[1,2],backend:'JavaScript'}));
test('missing backend preserves legacy C++ behavior',()=>assert.equal(P.nativeOrJS([1],()=>"[1]",null).backend,'C++'));
