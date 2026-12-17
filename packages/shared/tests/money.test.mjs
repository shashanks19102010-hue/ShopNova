import test from "node:test";import assert from "node:assert/strict";import {toMinorUnits,fromMinorUnits,formatINR} from "../src/money.ts";
test("money conversion avoids common floating point rounding errors",()=>{assert.equal(toMinorUnits(19.99),1999);assert.equal(fromMinorUnits(1999),19.99);});
test("money conversion rejects invalid values",()=>{assert.throws(()=>toMinorUnits(-1),RangeError);assert.throws(()=>fromMinorUnits(1.2),RangeError);});
test("INR formatting uses Indian currency conventions",()=>{assert.match(formatINR(123456.5),/₹/);});
