function hashToId(hash) {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
function openStudy(id, doc) {
  if (!id) return false;
  const el = doc.getElementById(id);
  if (!el || el.tagName !== "DETAILS") return false;
  el.open = true;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}
export {
  hashToId as h,
  openStudy as o
};
