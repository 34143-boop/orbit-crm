const initialContacts = [
  { name: "Olivia Chen", email: "olivia@terracotta.co", company: "Terracotta", status: "Customer", tone: "peach" },
  { name: "Marcus Reed", email: "marcus@bloom.work", company: "Bloom Works", status: "Lead", tone: "sky" },
  { name: "Priya Kapoor", email: "priya@formandfield.com", company: "Form & Field", status: "Active", tone: "lilac" },
  { name: "Theo Martin", email: "theo@kindred.studio", company: "Kindred Studio", status: "Customer", tone: "green" },
  { name: "Nina Alvarez", email: "nina@smallhours.co", company: "Small Hours", status: "Lead", tone: "rose" },
  { name: "Elliot Park", email: "elliot@daybreak.io", company: "Daybreak", status: "Active", tone: "sky" },
  { name: "Samira Wells", email: "samira@commonform.com", company: "Common Form", status: "Customer", tone: "peach" },
  { name: "Noah Brooks", email: "noah@wildwonder.com", company: "Wild Wonder", status: "Lead", tone: "green" }
];

const blockTitles = {
  welcome: ["A good day to grow", "✳"],
  contacts: ["Recent connections", "◎"],
  pipeline: ["Your pipeline", "↗"],
  followups: ["On your radar", "◷"],
  activity: ["Recent activity", "◌"],
  notes: ["Quick notes", "✎"],
  focus: ["Today's focus", "☑"]
};

const defaultBlocks = ["welcome", "contacts", "pipeline", "followups"];
let contacts = load("orbit-contacts", initialContacts);
let blocks = load("orbit-blocks", defaultBlocks);
let activePage = "overview";
let searchTerm = "";
let draggedBlock = null;
let toastTimer;

const grid = document.getElementById("dashboard-grid");
const contactDialog = document.getElementById("contact-dialog");
const blockDialog = document.getElementById("block-dialog");
const searchInput = document.getElementById("global-search");
const toast = document.getElementById("toast");

function load(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch (error) {
    console.warn(`Could not load ${key} from local storage.`, error);
    return structuredClone(fallback);
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key} to local storage.`, error);
    showToast("Changes couldn't be saved in this browser.");
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
}

function blockShell(id, content, extraClass = "") {
  const [title, icon] = blockTitles[id];
  return `<section class="block ${extraClass}" data-block="${id}" draggable="true">
    <div class="block-head"><div class="block-title"><span class="drag-grip" title="Drag to rearrange" aria-label="Drag to rearrange">⠿</span><span class="block-title-icon">${icon}</span>${title}</div><button class="block-action" aria-label="Block options">···</button></div>
    ${content}
  </section>`;
}

function renderWelcome() {
  return `<section class="block welcome-block" data-block="welcome" draggable="true">
    <div class="welcome-copy">
      <div class="welcome-tag">A LITTLE ROOM TO THINK</div>
      <h2>A good day to grow.</h2>
      <p>You’ve got 3 conversations in motion. Keep showing up, one thoughtful follow-up at a time.</p>
      <button class="button button-dark" data-action="show-contacts">See your people <span>↗</span></button>
    </div>
    <div class="welcome-art" aria-hidden="true"><span class="art-orbit"></span><span class="art-sun"></span><span class="art-leaf"></span><span class="art-leaf leaf-two"></span><span class="art-stem"></span><span class="art-star">✳</span><span class="art-star star-two">✳</span></div>
  </section>`;
}

function renderStats() {
  const leadCount = contacts.filter(contact => contact.status === "Lead").length;
  const data = [
    { label: "People you know", value: contacts.length, change: "↑ 12%", note: "vs. last month", icon: "◎", tone: "green", bars: [30, 45, 37, 58, 49, 73, 62, 89] },
    { label: "Open conversations", value: Math.max(leadCount + 4, 4), change: "↑ 8%", note: "vs. last month", icon: "↗", tone: "orange", bars: [50, 37, 58, 44, 71, 61, 82, 68] },
    { label: "Follow-ups due", value: 3, change: "2 today", note: "you’ve got this", icon: "◷", tone: "purple", bars: [35, 54, 42, 71, 60, 75, 58, 88] }
  ];
  return data.map(item => `<section class="block stat-block" data-block="stat-${item.tone}">
    <div class="stat-top"><span class="stat-label">${item.label}</span><span class="stat-symbol ${item.tone}">${item.icon}</span></div>
    <div><div class="stat-value">${item.value}<span class="stat-change">${item.change}</span></div><div class="stat-note">${item.note}</div></div>
    <div class="stat-spark ${item.tone === "orange" ? "orange-spark" : ""}">${item.bars.map(height => `<span style="height:${height}%"></span>`).join("")}</div>
  </section>`).join("");
}

function renderPipeline() {
  const stages = [
    { label: "New", dot: "#df9c67", width: "43%", value: "$12.4k", color: "#e7b27e" },
    { label: "In conversation", dot: "#8da6d0", width: "75%", value: "$28.6k", color: "#9bb0d5" },
    { label: "Considering", dot: "#a793ca", width: "54%", value: "$19.2k", color: "#b3a3d4" },
    { label: "Growing", dot: "#80ae87", width: "62%", value: "$23.8k", color: "#95bd9b" }
  ];
  const content = `<div class="block-subtitle">A snapshot of what’s taking shape</div><div class="pipeline-total">$84,000<small>potential value</small></div>
    <div class="pipeline-bars">${stages.map(stage => `<div class="pipeline-row"><span class="pipeline-stage"><i class="stage-dot" style="background:${stage.dot}"></i>${stage.label}</span><span class="stage-bar"><span style="width:${stage.width};background:${stage.color}"></span></span><span class="stage-value">${stage.value}</span></div>`).join("")}</div>
    <div class="pipeline-footer"><span>12 opportunities · 4 stages</span><button class="inline-link" data-action="show-pipeline">Open pipeline ↗</button></div>`;
  return blockShell("pipeline", content, "pipeline-block");
}

function renderFollowups() {
  const followups = [
    { day: "24", month: "TODAY", name: "Send the moodboard to Olivia", detail: "Olivia Chen · Terracotta", tone: "peach", type: "Email" },
    { day: "24", month: "TODAY", name: "Check in after the launch", detail: "Marcus Reed · Bloom Works", tone: "sky", type: "Follow-up" },
    { day: "25", month: "FRI", name: "Coffee & catch-up", detail: "Priya Kapoor · Form & Field", tone: "lilac", type: "Meeting" }
  ];
  const content = `<div class="block-subtitle">A few thoughtful touches go a long way</div>${followups.map(item => `<div class="follow-item"><span class="follow-date"><small>${item.month}</small><strong>${item.day}</strong></span><span class="follow-info"><strong>${item.name}</strong><small>${item.detail}</small></span><span class="follow-avatar avatar-${item.tone}">${initials(item.detail.split(" · ")[0])}</span></div>`).join("")}<div class="follow-footer"><button class="inline-link" data-action="show-activity">See all reminders ↗</button></div>`;
  return blockShell("followups", content, "follow-block");
}

function contactRows() {
  const filtered = contacts.filter(contact => {
    const haystack = `${contact.name} ${contact.email} ${contact.company} ${contact.status}`.toLowerCase();
    return haystack.includes(searchTerm.toLowerCase());
  });
  if (!filtered.length) return `<div class="empty-search">No connections found. Try another search.</div>`;
  return filtered.slice(0, activePage === "contacts" ? 30 : 4).map(contact => {
    const statusClass = contact.status.toLowerCase();
    return `<div class="contact-row">
      <span class="contact-main"><span class="contact-avatar avatar-${escapeHtml(contact.tone || "green")}">${escapeHtml(initials(contact.name))}</span><span class="contact-name">${escapeHtml(contact.name)}</span></span>
      <span class="contact-cell">${escapeHtml(contact.company)}</span><span class="contact-cell">${escapeHtml(contact.email || "—")}</span><span class="status-pill ${escapeHtml(statusClass)}">${escapeHtml(contact.status)}</span>
    </div>`;
  }).join("");
}

function renderContacts() {
  const content = `<div class="contact-list-head"><span>${contacts.length} people in your orbit</span><button class="inline-link" data-action="add-contact">+ Add someone</button></div>
    <div class="contact-row contact-table-label"><span>NAME</span><span>COMPANY</span><span>EMAIL</span><span>STATUS</span></div>
    <div id="contact-rows">${contactRows()}</div>`;
  return blockShell("contacts", content, "contacts-block");
}

function renderActivity() {
  const events = [
    ["↗", "You moved <strong>Olivia Chen</strong> to Growing", "Today, 10:42 AM"],
    ["＋", "You added <strong>Marcus Reed</strong> to your orbit", "Yesterday, 4:18 PM"],
    ["✉", "<strong>Priya Kapoor</strong> replied to your note", "Yesterday, 1:05 PM"],
    ["◷", "You had coffee with <strong>Theo Martin</strong>", "Tuesday, 11:30 AM"]
  ];
  return blockShell("activity", `<div class="block-subtitle">The little things adding up</div>${events.map(event => `<div class="activity-event"><span class="activity-mark">${event[0]}</span><div><p>${event[1]}</p><small>${event[2]}</small></div></div>`).join("")}`, "activity-block");
}

function renderNotes() {
  const note = localStorage.getItem("orbit-notes") || "";
  return blockShell("notes", `<div class="block-subtitle">A place to leave yourself a thought</div><textarea class="note-area" placeholder="Type a note...">${escapeHtml(note)}</textarea>`, "notes-block");
}

function renderFocus() {
  const content = `<div class="block-subtitle">A little progress is still progress</div><ul class="focus-items">
    <li><input type="checkbox"><span>Reach out to one new person</span></li>
    <li><input type="checkbox"><span>Send Olivia the moodboard</span></li>
    <li><input type="checkbox"><span>Make space for a proper lunch</span></li>
  </ul>`;
  return blockShell("focus", content, "focus-block");
}

function renderPage() {
  document.getElementById("current-date").textContent = new Intl.DateTimeFormat("en", {
    weekday: "long", month: "long", day: "numeric", year: "numeric"
  }).format(new Date()).toUpperCase();
  const pageCopy = {
    overview: ["Overview", "Good morning, Jamie", "A little structure for your big-picture thinking."],
    contacts: ["Contacts", "Your people, all here.", "Real relationships are the best kind of pipeline."],
    pipeline: ["Pipeline", "Good things are growing.", "A gentle nudge to keep the right conversations moving."],
    activity: ["Activity", "The story so far.", "Small moments, thoughtful follow-ups, lasting connections."]
  }[activePage];
  document.getElementById("breadcrumb-current").textContent = pageCopy[0];
  document.getElementById("page-title").textContent = pageCopy[1];
  document.getElementById("page-subtitle").textContent = pageCopy[2];
  document.getElementById("contact-count").textContent = contacts.length;

  if (activePage === "overview") {
    const content = {
      welcome: renderWelcome,
      contacts: renderContacts,
      pipeline: renderPipeline,
      followups: renderFollowups,
      activity: renderActivity,
      notes: renderNotes,
      focus: renderFocus
    };
    grid.innerHTML = `${renderWelcome()}${renderStats()}${blocks.filter(id => id !== "welcome" && content[id]).map(id => content[id]()).join("")}`;
  } else if (activePage === "contacts") {
    grid.innerHTML = renderContacts();
  } else if (activePage === "pipeline") {
    grid.innerHTML = `${renderPipeline()}${renderFollowups()}${renderActivity()}`;
  } else {
    grid.innerHTML = `${renderActivity()}${renderFollowups()}${renderContacts()}`;
  }
}

function setPage(page) {
  activePage = page;
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  renderPage();
}

function openContactDialog() {
  contactDialog.showModal();
  contactDialog.querySelector('[name="name"]').focus();
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => setPage(button.dataset.page));
});

document.getElementById("top-add-contact").addEventListener("click", openContactDialog);
document.querySelector(".modal-close").addEventListener("click", () => contactDialog.close());
document.querySelector(".modal-cancel").addEventListener("click", () => contactDialog.close());
document.querySelectorAll(".modal-close")[1].addEventListener("click", () => blockDialog.close());

document.getElementById("contact-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = String(data.get("name")).trim();
  if (!name) return;
  contacts.unshift({
    name,
    email: String(data.get("email")).trim(),
    company: String(data.get("company")).trim() || "Independent",
    status: "Lead",
    tone: ["peach", "sky", "lilac", "rose", "green"][contacts.length % 5]
  });
  save("orbit-contacts", contacts);
  event.currentTarget.reset();
  contactDialog.close();
  renderPage();
  showToast(`${name} is now in your orbit.`);
});

document.getElementById("add-block").addEventListener("click", () => blockDialog.showModal());
document.querySelectorAll(".block-option").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.add;
    if (!blocks.includes(id)) blocks.push(id);
    save("orbit-blocks", blocks);
    blockDialog.close();
    setPage("overview");
    showToast(`${blockTitles[id][0]} added to your workspace.`);
  });
});

document.getElementById("reset-layout").addEventListener("click", () => {
  blocks = [...defaultBlocks];
  save("orbit-blocks", blocks);
  setPage("overview");
  showToast("Your original layout is back.");
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim();
  const rows = document.getElementById("contact-rows");
  if (rows) rows.innerHTML = contactRows();
  if (searchTerm && activePage !== "contacts") {
    setPage("contacts");
    searchInput.value = searchTerm;
  }
});

document.addEventListener("click", event => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (action === "show-contacts") setPage("contacts");
  if (action === "show-pipeline") setPage("pipeline");
  if (action === "show-activity") setPage("activity");
  if (action === "add-contact") openContactDialog();
});

document.addEventListener("input", event => {
  if (event.target.matches(".note-area")) {
    try {
      localStorage.setItem("orbit-notes", event.target.value);
    } catch (error) {
      console.warn("Could not save your note.", error);
    }
  }
});

grid.addEventListener("dragstart", event => {
  const block = event.target.closest("[data-block]");
  if (!block || block.dataset.block.startsWith("stat-") || activePage !== "overview") return;
  draggedBlock = block.dataset.block;
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text/plain", draggedBlock);
  requestAnimationFrame(() => block.classList.add("dragging"));
});

grid.addEventListener("dragover", event => {
  const target = event.target.closest("[data-block]");
  if (!draggedBlock || !target || target.dataset.block.startsWith("stat-")) return;
  event.preventDefault();
  grid.querySelectorAll(".drag-over").forEach(block => block.classList.remove("drag-over"));
  if (target.dataset.block !== draggedBlock) target.classList.add("drag-over");
});

grid.addEventListener("drop", event => {
  const target = event.target.closest("[data-block]");
  if (!draggedBlock || !target || target.dataset.block.startsWith("stat-")) return;
  event.preventDefault();
  const from = blocks.indexOf(draggedBlock);
  const to = blocks.indexOf(target.dataset.block);
  if (from >= 0 && to >= 0 && from !== to) {
    blocks.splice(from, 1);
    blocks.splice(to, 0, draggedBlock);
    save("orbit-blocks", blocks);
    renderPage();
  }
});

grid.addEventListener("dragend", () => {
  draggedBlock = null;
  grid.querySelectorAll(".dragging, .drag-over").forEach(block => block.classList.remove("dragging", "drag-over"));
});

document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape") {
    contactDialog.close();
    blockDialog.close();
  }
});

renderPage();
