// Pitchside Hub interactions
const filterButtons = document.querySelectorAll("#filter-buttons button");
const roleCards = document.querySelectorAll("#role-cards .card");
const roleSearch = document.querySelector("#role-search");
const emptyState = document.querySelector("#role-empty");
let activeRole = "all";

function filterRoles() {
  const term = roleSearch.value.trim().toLowerCase();
  let visibleCount = 0;
  roleCards.forEach((card) => {
    const roleMatches = activeRole === "all" || card.dataset.role === activeRole;
    const textMatches = card.textContent.toLowerCase().includes(term);
    const visible = roleMatches && textMatches;
    card.classList.toggle("hidden", !visible);
    if (visible) visibleCount++;
  });
  emptyState.hidden = visibleCount !== 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeRole = button.dataset.role;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    filterRoles();
  });
});
roleSearch.addEventListener("input", filterRoles);

const matches = [
  { home: "Harbor City", homeScore: 2, away: "Metro Rovers", awayScore: 1, summary: "Harbor City controlled possession in the second half and scored the winner after switching play quickly." },
  { home: "Northside Athletic", homeScore: 3, away: "United Albion", awayScore: 3, summary: "An end-to-end contest full of coordinated pressing, quick transitions and set-piece goals." },
  { home: "Valley Rangers", homeScore: 2, away: "Crown Town", awayScore: 2, summary: "Two late goals transformed a quiet match into a dramatic finish. Both sides kept attacking until the final whistle." }
];
const matchButtons = document.querySelectorAll("#match-buttons button");
matchButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const match = matches[Number(button.dataset.match)];
    document.querySelector("#home-team").textContent = match.home;
    document.querySelector("#away-team").textContent = match.away;
    document.querySelector("#home-score").textContent = match.homeScore;
    document.querySelector("#away-score").textContent = match.awayScore;
    document.querySelector("#match-summary").textContent = match.summary;
    matchButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
  });
});

// This is a browser-local demonstration poll, not a shared online voting system.
const voteButtons = document.querySelectorAll("#vote-buttons button");
const pollOutput = document.querySelector("#poll-output");
const storageKey = "pitchsideHubVotes";
const voteStateKey = "pitchsideHubHasVoted";
const players = ["Centre-back (#4)", "Playmaker (#8)", "Winger (#11)"];
let votes = {};
try {
  votes = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch {
  votes = {};
}
players.forEach((player) => { votes[player] = Number(votes[player]) || 0; });

function renderPoll() {
  const total = players.reduce((sum, player) => sum + votes[player], 0);
  pollOutput.innerHTML = total === 0
    ? "No votes yet. Be the first to vote."
    : `<strong>${total} total vote${total === 1 ? "" : "s"}</strong>` +
      players.map((player) => {
        const percent = Math.round((votes[player] / total) * 100);
        return `<div class="result-row"><span>${player}</span><span class="bar-track"><span class="bar-fill" style="display:block;width:${percent}%"></span></span><strong>${percent}%</strong></div>`;
      }).join("");
  const alreadyVoted = localStorage.getItem(voteStateKey) === "true";
  voteButtons.forEach((button) => {
    button.disabled = alreadyVoted;
    button.classList.toggle("selected", alreadyVoted && button.dataset.player === localStorage.getItem("pitchsideHubChoice"));
  });
  if (alreadyVoted) {
    pollOutput.insertAdjacentHTML("afterbegin", "<p>You have already voted on this browser.</p>");
  }
}

voteButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (localStorage.getItem(voteStateKey) === "true") return;
    const player = button.dataset.player;
    votes[player] += 1;
    localStorage.setItem(storageKey, JSON.stringify(votes));
    localStorage.setItem(voteStateKey, "true");
    localStorage.setItem("pitchsideHubChoice", player);
    renderPoll();
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();
renderPoll();
