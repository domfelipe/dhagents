// Imported first by each entry point (the web app's and the server's), for its effect: under the brand, every agent
// is drawn with DHAgents' body from the first frame. Upstream's tests run with the brand off and keep upstream's.
import { BRAND } from "@agenteschat/i18n/brand";
import { setBodyShape } from "../agent/engine.js";
import { BODY_SHAPE } from "./dhagents";

if (BRAND.on) setBodyShape(BODY_SHAPE.radius, BODY_SHAPE.cut);
