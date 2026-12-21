// Number formatting for the admin screens: short, never a wall of digits.
import { compact, nairaCompact } from '../web/src/lib/format.js';

let failures = 0;
const eq = (name, got, want) => { const pass = got === want; if (!pass) failures++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  — ${JSON.stringify(got)}${pass ? '' : ' wanted ' + JSON.stringify(want)}`); };

eq('zero', compact(0), '0');
eq('under a thousand stays whole', compact(999), '999');
eq('thousand drops .0', compact(1000), '1k');
eq('1.2k', compact(1200), '1.2k');
eq('millions', compact(3400000), '3.4M');
eq('rounding up crosses into millions', compact(999999), '1M');
eq('null is 0', compact(null), '0');
eq('text that is not a number is 0', compact('abc'), '0');
eq('naira millions', nairaCompact(1250000), '₦1.25M');
eq('naira thousands', nairaCompact(5000), '₦5k');
eq('naira small', nairaCompact(750), '₦750');
eq('naira rounds kobo', nairaCompact(749.6), '₦750');
console.log(failures ? `\n${failures} FAILED` : '\nAll format tests passed');
process.exit(failures ? 1 : 0);
