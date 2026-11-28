//! The name this fork's build ships under. It is on in every build and off in this crate's tests, which read every
//! text and every address as upstream wrote it: they stay as written, and a merge from upstream brings them in clean.
//! The pages' side of this is packages/i18n/src/brand.ts (on by default too, off in the tests' preload).

/// Whether this build carries the brand. With it on the app never asks upstream's servers for anything: no
/// self-update (`update_install`), no problem report sent to upstream (`problem_report::target`).
pub const ON: bool = !cfg!(test);

/// The product's name where the app itself writes it: the window's title, the tray's tooltip, a report's details line.
pub const NAME: &str = if ON { "DHAgents" } else { "agentes.chat" };
