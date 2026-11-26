// Upstream's tests assert the product's name, and the entry points to its apps, as upstream wrote them: they run
// with the brand off and stay as written, so a merge from upstream brings its tests in clean. The fork's own tests
// (the dhagents-*.test.ts files) turn the brand on for themselves.
import { setBrandSwap } from "../../packages/i18n/src/brand";

setBrandSwap(false);
