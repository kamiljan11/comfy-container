const str = (v) => typeof v === "string" ? v : "";
const field = (data, key) => typeof data === "object" && data !== null ? data[key] : void 0;
function toWaitlistInput(data) {
  return {
    email: str(field(data, "email")),
    name: str(field(data, "name")),
    goal: str(field(data, "goal")),
    level: str(field(data, "level")),
    hp: str(field(data, "hp"))
  };
}
const MAX_TOKEN_CHARS = 2200;
function toConfirmInput(data) {
  return { t: str(field(data, "t")).slice(0, MAX_TOKEN_CHARS) };
}
export {
  toConfirmInput as a,
  toWaitlistInput as t
};
