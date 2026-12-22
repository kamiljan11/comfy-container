function formatDate(iso, lang) {
  return (/* @__PURE__ */ new Date(`${iso}T12:00:00Z`)).toLocaleDateString(lang === "pl" ? "pl-PL" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  });
}
export {
  formatDate as f
};
