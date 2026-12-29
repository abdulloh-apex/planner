let f = () => {}; export const onGo = g => { f = g; }; export const go = p => { if (location.hash.slice(1) !== p) location.hash = p; else f(p); };
