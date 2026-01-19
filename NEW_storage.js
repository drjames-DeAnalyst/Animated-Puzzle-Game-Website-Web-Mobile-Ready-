function saveGame(data) {
  localStorage.setItem("jamesBricks", JSON.stringify(data));
}

function loadGame() {
  return JSON.parse(localStorage.getItem("jamesBricks"));
}