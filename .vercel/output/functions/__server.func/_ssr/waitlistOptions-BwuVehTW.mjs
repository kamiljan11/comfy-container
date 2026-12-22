const GOALS = {
  praca: "praca na etacie",
  firma: "własna firma",
  prywatnie: "sprawy prywatne",
  nauka: "nauka i rozwój"
};
const LEVELS = {
  nie: "jeszcze nie używam",
  czasem: "używam czasem",
  codziennie: "używam codziennie"
};
function isGoal(v) {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(GOALS, v);
}
function isLevel(v) {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(LEVELS, v);
}
export {
  GOALS as G,
  LEVELS as L,
  isLevel as a,
  isGoal as i
};
