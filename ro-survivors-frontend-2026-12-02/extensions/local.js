// Register reviewed, same-site MODs here. See docs/extensions.md.

// 熊寶模式：P2P 私人廣場已停用（會對外連線並暴露 IP）
const mods = [];
const query = new URLSearchParams(globalThis.location?.search);
const disabled = new Set(query.getAll("nomod"));
if (query.has("nop2p")) disabled.add("p2p");
export const localExtensions = mods.filter(mod => !disabled.has(mod.id));
