const str = (v) => typeof v === "string" ? v : "";
const field = (data, key) => typeof data === "object" && data !== null ? data[key] : void 0;
const MAX_SOURCE_CHARS = 100;
function toLeadInput(data) {
  const transcript = field(data, "transcript");
  return {
    name: str(field(data, "name")),
    email: str(field(data, "email")),
    message: str(field(data, "message")),
    transcript: Array.isArray(transcript) ? transcript : [],
    hp: str(field(data, "hp")),
    source: str(field(data, "source")).slice(0, MAX_SOURCE_CHARS)
  };
}
export {
  toLeadInput as t
};
