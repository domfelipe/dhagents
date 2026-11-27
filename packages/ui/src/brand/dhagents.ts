/**
 * DHAgents' own mark, drawn from DomHubs' symbol: its grid of four blocks with their cut corners, the fourth one
 * hollow (the agent joining the team). One path in a 32×32 box, one colour. The app's icons are made from it
 * (scripts/dhagents/icons.mjs).
 */
export const MARK_PATH =
  "M1 1H15V9L9 15H1Z M17 1H25L31 7V15H17Z M1 17H15V25L9 31H1Z M17 17H31V25L25 31H17Z M20 20V28H23.8L28 23.8V20Z";

/** The name as the logo writes it. */
export const WORDMARK = "DHAgents";

/**
 * The agents' body under this brand: a square with the same small corner all round. Upstream's body, three round
 * corners and a cut one, is its registered symbol.
 */
export const BODY_SHAPE = { radius: 0.08, cut: 0.08 } as const;
