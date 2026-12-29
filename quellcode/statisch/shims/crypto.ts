export const createHmac = () => { const h = { update: () => h, digest: () => "-" }; return h; }; export const randomUUID = () => crypto.randomUUID();
