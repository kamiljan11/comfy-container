const str = (v) => typeof v === "string" ? v : "";
const field = (data, key) => typeof data === "object" && data !== null ? data[key] : void 0;
function toSuggestInput(data) {
  return {
    kind: str(field(data, "kind")),
    word: str(field(data, "word")),
    context: str(field(data, "context")),
    email: str(field(data, "email")),
    consent: str(field(data, "consent")),
    hp: str(field(data, "hp"))
  };
}
export {
  toSuggestInput as t
};
