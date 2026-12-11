// Graduates now come from the Django database (see core/views.py).
// Django embeds them in the page as JSON, and this line reads that JSON.
const graduatesTag = document.getElementById('graduates-data');
const graduates = graduatesTag ? JSON.parse(graduatesTag.textContent) : [];

const suggestions = [
	{ id: 'priya', name: 'Priya Shah', role: 'People & Culture · Monzo', avatar: 'photo-1544005313-94ddf0286df2' },
	{ id: 'daniel', name: 'Daniel Brooks', role: 'Design Lead · Fable', avatar: 'photo-1501196354995-cbb51c65aaea' },
	{ id: 'elena', name: 'Elena Rossi', role: 'Talent Partner · Octopus', avatar: 'photo-1551836022-d5d88e9218df' }
];

const connectionStates = new Set();
const savedProfiles = new Set();
const graduateList = document.querySelector('#graduate-list');
const searchInput = document.querySelector('#graduate-search');
const locationFilter = document.querySelector('#location-filter');
const disciplineFilter = document.querySelector('#discipline-filter');
const availabilityFilter = document.querySelector('#availability-filter');
const emptyState = document.querySelector('#empty-state');
const loadMoreButton = document.querySelector('#load-more');
const toast = document.querySelector('#toast');
let showAll = false;
let activeSort = 'recommended';
let toastTimer;

function imageUrl(id, width = 160) {
	return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;
}

function initials(name) {
	return name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join('');
}

const avatarStyle = 'display:grid;place-items:center;background:#dbe8fc;color:#12295a;font-weight:700;font-size:14px;flex:0 0 auto';

function graduateCard(person) {
	const connected = connectionStates.has(person.id);
	const saved = savedProfiles.has(person.id);
	const project = person.project
		? `<div class="project-preview" style="grid-template-columns:1fr"><div class="project-copy"><small>${esc(person.projectType)}</small><strong>${esc(person.project)}</strong></div></div>`
		: '';
	return `<article class="graduate-card">
		<span class="graduate-avatar" style="${avatarStyle}" aria-hidden="true">${esc(initials(person.name))}</span>
		<div class="graduate-main">
			<div class="graduate-name-row"><h3 class="graduate-name">${esc(person.name)}</h3></div>
			<p class="graduate-role">${esc(person.role)}</p>
			<div class="graduate-meta"><span><i data-lucide="graduation-cap"></i>${esc(person.degree)}</span><span><i data-lucide="map-pin"></i>${esc(person.location)}</span></div>
			<div class="skill-list">${person.skills.map(skill => `<span class="skill-chip">${esc(skill)}</span>`).join('')}</div>
			${project}
		</div>
		<div class="graduate-side"><span class="availability">${esc(person.availability)}</span><div class="graduate-actions"><button class="connect-button ${connected ? 'sent' : ''}" data-connect="${person.id}"><i data-lucide="${connected ? 'check' : 'user-round-plus'}"></i>${connected ? 'Request sent' : 'Connect'}</button><button class="save-button ${saved ? 'saved' : ''}" data-save="${person.id}" aria-label="${saved ? 'Remove saved profile' : 'Save profile'}"><i data-lucide="${saved ? 'bookmark-check' : 'bookmark'}"></i></button></div></div>
	</article>`;
}

function fillFilterOptions() {
	const locations = [...new Set(graduates.map(p => p.location).filter(Boolean))].sort();
	const skills = [...new Set(graduates.flatMap(p => p.skills))].sort();
	locationFilter.innerHTML = '<option value="">Anywhere</option>' + locations.map(l => `<option>${esc(l)}</option>`).join('');
	disciplineFilter.innerHTML = '<option value="">All skills</option>' + skills.map(k => `<option>${esc(k)}</option>`).join('');
	availabilityFilter.innerHTML = '<option value="">Any availability</option><option>Available now</option><option>Not currently available</option>';
}

function filteredGraduates() {
	const query = searchInput.value.trim().toLowerCase();
	const location = locationFilter.value;
	const skill = disciplineFilter.value;
	const availability = availabilityFilter.value;
	let matches = graduates.filter(person => {
		const searchable = [person.name, person.role, person.degree, person.location, person.project, ...person.skills].join(' ').toLowerCase();
		return (!query || searchable.includes(query)) && (!location || person.location === location) && (!skill || person.skills.includes(skill)) && (!availability || person.availability === availability);
	});
	if (activeSort === 'recent') matches = [...matches].sort((a, b) => b.year - a.year);
	if (activeSort === 'projects') matches = [...matches].sort((a, b) => b.projectCount - a.projectCount);
	return matches;
}

function renderGraduates() {
	const matches = filteredGraduates();
	const visible = showAll || searchInput.value || locationFilter.value || disciplineFilter.value || availabilityFilter.value ? matches : matches.slice(0, 4);
	graduateList.innerHTML = visible.map(graduateCard).join('');
	emptyState.hidden = matches.length > 0;
	loadMoreButton.hidden = matches.length <= visible.length;
	loadMoreButton.innerHTML = `Show ${matches.length - visible.length} more graduates <i data-lucide="arrow-down"></i>`;
	if (window.lucide) window.lucide.createIcons();
}

function showToast(message) {
	toast.querySelector('span').textContent = message;
	toast.classList.add('show');
	clearTimeout(toastTimer);
	toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

document.querySelector('#search-form').addEventListener('submit', event => event.preventDefault());
[searchInput, locationFilter, disciplineFilter, availabilityFilter].forEach(control => control.addEventListener('input', () => {
	showAll = false;
	renderGraduates();
}));

document.querySelector('#filter-toggle').addEventListener('click', () => {
	const drawer = document.querySelector('#filter-drawer');
	drawer.hidden = !drawer.hidden;
});

function clearFilters() {
	searchInput.value = '';
	locationFilter.value = '';
	disciplineFilter.value = '';
	availabilityFilter.value = '';
	showAll = false;
	renderGraduates();
}

document.querySelector('#clear-filters').addEventListener('click', clearFilters);
document.querySelector('#empty-clear').addEventListener('click', clearFilters);
document.querySelector('#load-more').addEventListener('click', () => {
	showAll = true;
	renderGraduates();
});

document.querySelectorAll('.result-tab').forEach(button => button.addEventListener('click', () => {
	activeSort = button.dataset.sort;
	document.querySelectorAll('.result-tab').forEach(tab => {
		tab.classList.toggle('active', tab === button);
		tab.setAttribute('aria-selected', tab === button ? 'true' : 'false');
	});
	renderGraduates();
}));

document.querySelector('#view-toggle').addEventListener('click', event => {
	graduateList.classList.toggle('compact');
	const compact = graduateList.classList.contains('compact');
	event.currentTarget.innerHTML = `<i data-lucide="${compact ? 'rows-3' : 'layout-grid'}"></i>`;
	event.currentTarget.setAttribute('aria-label', compact ? 'Show project previews' : 'Switch to compact results');
	if (window.lucide) window.lucide.createIcons();
});


/* ===== Pages, state and routing ===== */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icons = () => { if (window.lucide) window.lucide.createIcons(); };
const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

const pageTitles = { discover: 'Discover talent', network: 'My network', opportunities: 'Opportunities', events: 'Events', messages: 'Messages', company: 'Company profile', settings: 'Settings' };
const opportunities = [
	{ id: 'o1', title: 'Graduate Product Designer', location: 'London / Hybrid', type: 'Full-time', discipline: 'Product design', posted: '4 days ago', applicants: 23, open: true },
	{ id: 'o2', title: 'Software Engineering Associate', location: 'Remote', type: 'Graduate programme', discipline: 'Engineering', posted: '1 week ago', applicants: 41, open: true }
];
const events = [
	{ id: 'live', title: 'Building the teams of tomorrow', host: 'GradBridge Live', format: 'Online', date: inDays(7), time: '4:00 PM', attending: 84, about: 'A candid conversation on emerging talent.' },
	{ id: 'review', title: 'Portfolio review: design & digital', host: 'Northstar Studio', format: 'In person · London', date: inDays(14), time: '5:30 PM', attending: 32, about: 'Meet graduates and review work together.' }
];
const conversations = [
	{ id: 'maya', name: 'Maya Patel', avatar: 'photo-1534528741775-53994a69daeb', messages: [{ from: 'them', text: 'Thanks for reaching out. I would love to hear more about the team.', time: '10:42 AM' }] },
	{ id: 'jordan', name: 'Jordan Lee', avatar: 'photo-1500648767791-00dcc994a43e', messages: [{ from: 'them', text: 'I have added a few details about my community project to my portfolio.', time: 'Yesterday' }] },
	{ id: 'amina', name: 'Amina Okafor', avatar: 'photo-1531123897727-8f129e1688ce', messages: [{ from: 'them', text: 'That sounds like a great fit for the kind of work I am looking for.', time: 'Tuesday' }] }
];
const settings = { email: true, messages: true, requests: true, activity: true, discovery: true, digest: 'weekly' };
const company = { name: 'Northstar Studio', website: 'northstar.studio', size: '51-100 people', location: 'London', about: '', visible: true };
const rsvps = new Set();
const unread = new Set(['maya', 'jordan', 'amina']);
let oppFilter = 'all', activeThread = 'maya', networkQuery = '', currentPage = 'discover';

const fmtDate = (d, opts) => d.toLocaleDateString('en-GB', opts);

function personRow(p) {
	const connected = connectionStates.has(p.id), saved = savedProfiles.has(p.id);
	return `<article class="person-row"><span class="graduate-avatar" style="${avatarStyle};width:48px;height:48px" aria-hidden="true">${esc(initials(p.name))}</span><div><h3>${esc(p.name)}</h3><p>${esc(p.role)} · ${esc(p.location)}</p><div class="skill-list">${p.skills.map(s => `<span class="skill-chip">${esc(s)}</span>`).join('')}</div></div><div class="graduate-actions"><button class="connect-button ${connected ? 'sent' : ''}" data-connect="${p.id}"><i data-lucide="${connected ? 'check' : 'user-round-plus'}"></i>${connected ? 'Request sent' : 'Connect'}</button><button class="save-button ${saved ? 'saved' : ''}" data-save="${p.id}" aria-label="${saved ? 'Remove saved profile' : 'Save profile'}"><i data-lucide="${saved ? 'bookmark-check' : 'bookmark'}"></i></button></div></article>`;
}

function renderSuggestions() {
	const html = suggestions.map(p => {
		const sent = connectionStates.has(p.id);
		return `<div class="suggestion"><img src="${imageUrl(p.avatar, 80)}" alt="" loading="lazy"><div class="suggestion-copy"><strong>${p.name}</strong><small>${p.role}</small></div><button class="suggestion-connect ${sent ? 'sent' : ''}" data-connect="${p.id}" aria-label="${sent ? 'Request sent to' : 'Connect with'} ${p.name}"><i data-lucide="${sent ? 'check' : 'plus'}"></i></button></div>`;
	}).join('');
	$$('.suggestion-list').forEach(list => { list.innerHTML = html; });
	icons();
}

function renderNetwork() {
	const q = networkQuery.trim().toLowerCase();
	const list = graduates.filter(p => [p.name, p.role, p.location, ...p.skills].join(' ').toLowerCase().includes(q));
	$('#network-stats').innerHTML = [['Connections', 8], ['Requests sent', connectionStates.size], ['Saved profiles', savedProfiles.size]].map(([label, value]) => `<div class="stat"><strong>${value}</strong><span>${label}</span></div>`).join('');
	$('#network-list').innerHTML = list.map(personRow).join('');
	$('#network-empty').hidden = list.length > 0;
	icons();
}

function renderOpportunities() {
	const shown = opportunities.filter(o => oppFilter === 'all' || (oppFilter === 'open') === o.open);
	$$('[data-opp-filter]').forEach(tab => {
		const on = tab.dataset.oppFilter === oppFilter;
		tab.classList.toggle('active', on);
		tab.setAttribute('aria-selected', on);
	});
	$('#opportunity-list').innerHTML = shown.length ? shown.map(o => `<article class="panel opp-card"><div><h3>${esc(o.title)}</h3><p>${esc(company.name)} · ${esc(o.location)}</p><div class="skill-list"><span class="skill-chip">${esc(o.discipline)}</span><span class="skill-chip">${esc(o.type)}</span></div></div><div class="opp-meta"><span class="status ${o.open ? 'open' : 'closed'}">${o.open ? 'Open' : 'Closed'}</span><small>${o.applicants} applicants · Posted ${esc(o.posted)}</small><button class="button button-light" data-toggle-opp="${o.id}">${o.open ? 'Close listing' : 'Reopen listing'}</button></div></article>`).join('') : '<div class="empty-note">Nothing here yet. Post an opportunity to start meeting graduates.</div>';
}

function syncRail() {
	const e = events[0], going = rsvps.has(e.id);
	$('.event-date b').textContent = fmtDate(e.date, { day: '2-digit' });
	$('.event-date small').textContent = fmtDate(e.date, { month: 'short' }).toUpperCase();
	$('.event-attendance > span').textContent = `+${e.attending + (going ? 1 : 0)} attending`;
	const btn = $('#rsvp-button');
	btn.textContent = going ? 'You are going' : 'Save my spot';
	btn.setAttribute('aria-pressed', going);
}

function renderEvents() {
	$('#event-list').innerHTML = events.map(e => {
		const going = rsvps.has(e.id);
		return `<article class="panel event-row"><div class="date-tile"><b>${fmtDate(e.date, { day: '2-digit' })}</b><small>${fmtDate(e.date, { month: 'short' }).toUpperCase()}</small></div><div><h3>${e.title}</h3><p>${e.host} · ${e.format} · ${fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}, ${e.time}</p><p>${e.attending + (going ? 1 : 0)} people attending. ${e.about}</p></div><button class="rsvp-button" data-rsvp="${e.id}" aria-pressed="${going}" style="height:36px;padding:0 14px;font-size:13px">${going ? 'You are going' : 'Save my spot'}</button></article>`;
	}).join('');
	syncRail();
}

function updateUnread() {
	const badge = $('.message-count');
	badge.textContent = unread.size;
	badge.hidden = unread.size === 0;
}

function renderMessages() {
	unread.delete(activeThread);
	const c = conversations.find(x => x.id === activeThread);
	$('#messages-layout').innerHTML = `<div class="thread-list">${conversations.map(t => {
		const last = t.messages[t.messages.length - 1];
		return `<button class="thread-item ${t.id === activeThread ? 'active' : ''}" data-thread="${t.id}"><img src="${imageUrl(t.avatar, 80)}" alt=""><span><strong>${t.name}</strong><small>${esc(last.text)}</small></span>${unread.has(t.id) ? '<i class="unread" aria-label="Unread"></i>' : ''}</button>`;
	}).join('')}</div><section class="thread"><div class="thread-head"><img src="${imageUrl(c.avatar, 80)}" alt=""><div><strong>${c.name}</strong><small>Graduate</small></div></div><div class="thread-body">${c.messages.map(m => `<div class="bubble ${m.from === 'me' ? 'me' : ''}">${esc(m.text)}<time>${m.time}</time></div>`).join('')}</div><form class="composer" id="composer"><input id="composer-input" aria-label="Message ${c.name}" placeholder="Write a message" autocomplete="off" required><button class="button button-dark" type="submit">Send</button></form></section>`;
	const body = $('.thread-body');
	body.scrollTop = body.scrollHeight;
	updateUnread();
	icons();
}

const strength = () => Math.round([company.name, company.website, company.size, company.location, company.about.trim()].filter(Boolean).length / 5 * 100);

function updateCompanyUI() {
	const s = strength();
	$('.plan-progress span').style.width = s + '%';
	$('.plan-card small b').textContent = s + '%';
	$('.workspace-copy strong').textContent = company.name;
	$('.workspace-avatar').textContent = (company.name.trim()[0] || 'N').toUpperCase();
	$('#company-strength-bar').style.width = s + '%';
	$('#company-strength-text').textContent = s === 100 ? 'Your profile is complete.' : `Your profile is ${s}% complete. Add a short description to help graduates understand what you do.`;
}

function renderCompany() {
	const form = $('#company-form');
	Object.entries(company).forEach(([key, value]) => {
		const field = form.elements[key];
		if (!field) return;
		if (field.type === 'checkbox') field.checked = value; else field.value = value;
	});
	updateCompanyUI();
}

function switchRow(key, label, hint) {
	return `<div class="settings-row"><span>${label}<small>${hint}</small></span><label class="switch"><input type="checkbox" role="switch" data-setting="${key}" aria-label="${label}" ${settings[key] ? 'checked' : ''}><span></span></label></div>`;
}

function renderSettings() {
	$('#settings-body').innerHTML = `<section class="panel settings-group"><h3>Notifications</h3>${switchRow('email', 'Email notifications', 'Messages and connection requests')}${switchRow('messages', 'Message alerts', 'Show a badge when someone replies')}${switchRow('requests', 'Connection requests', 'Tell me when a graduate accepts')}<div class="settings-row"><span>Weekly digest<small>How often we summarise new graduates</small></span><select data-setting="digest" aria-label="Digest frequency"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="never">Never</option></select></div></section><section class="panel settings-group"><h3>Privacy</h3>${switchRow('activity', 'Profile activity', 'Let your network know when you post')}${switchRow('discovery', 'Recruiter discovery', 'Allow graduates to find your company')}</section>`;
	$('[data-setting="digest"]').value = settings.digest;
}

const renderers = { discover: () => renderGraduates(), network: renderNetwork, opportunities: renderOpportunities, events: renderEvents, messages: renderMessages, company: renderCompany, settings: renderSettings };

function showPage(name) {
	if (!pageTitles[name]) name = 'discover';
	currentPage = name;
	$$('.page').forEach(page => { page.hidden = page.id !== `page-${name}`; });
	$$('.nav-item').forEach(item => {
		const on = item.dataset.view === name;
		item.classList.toggle('active', on);
		if (on) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
	});
	$('#breadcrumb-current').textContent = pageTitles[name];
	document.title = `${pageTitles[name]} | GradBridge`;
	renderers[name]();
	window.scrollTo(0, 0);
}

function go(name) {
	if (location.hash === `#${name}`) showPage(name); else location.hash = name;
}

function refreshAll() {
	renderSuggestions();
	renderers[currentPage]();
	if (currentPage !== 'discover') renderGraduates();
	$('#connection-stat').textContent = 24 + connectionStates.size;
}

/* ===== Events ===== */
$$('.nav-item').forEach(button => button.addEventListener('click', () => go(button.dataset.view)));
$$('[data-view-link]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); go(link.dataset.viewLink); }));
window.addEventListener('hashchange', () => {
	const name = location.hash.slice(1);
	if (!appShell.hidden && pageTitles[name]) showPage(name);
});

$('#network-search').addEventListener('input', event => { networkQuery = event.target.value; renderNetwork(); });
$('[data-focus-search]').addEventListener('click', () => searchInput.focus());
$('#post-opportunity').addEventListener('click', () => { go('opportunities'); $('#opportunity-dialog').showModal(); });

document.addEventListener('click', event => {
	const t = event.target;
	const connect = t.closest('[data-connect]');
	if (connect) {
		const id = connect.dataset.connect;
		if (!connectionStates.has(id)) { connectionStates.add(id); refreshAll(); showToast('Connection request sent.'); }
		return;
	}
	const save = t.closest('[data-save]');
	if (save) {
		const id = save.dataset.save;
		if (savedProfiles.has(id)) savedProfiles.delete(id); else savedProfiles.add(id);
		refreshAll();
		showToast(savedProfiles.has(id) ? 'Profile saved to your shortlist.' : 'Profile removed from your shortlist.');
		return;
	}
	const rsvp = t.closest('[data-rsvp], #rsvp-button');
	if (rsvp) {
		const id = rsvp.dataset.rsvp || 'live';
		if (rsvps.has(id)) { rsvps.delete(id); showToast('You are no longer going to this event.'); }
		else { rsvps.add(id); showToast('You are registered for this event.'); }
		renderEvents();
		return;
	}
	const toggleOpp = t.closest('[data-toggle-opp]');
	if (toggleOpp) {
		const opp = opportunities.find(o => o.id === toggleOpp.dataset.toggleOpp);
		opp.open = !opp.open;
		renderOpportunities();
		showToast(opp.open ? 'Listing reopened.' : 'Listing closed.');
		return;
	}
	const tab = t.closest('[data-opp-filter]');
	if (tab) { oppFilter = tab.dataset.oppFilter; renderOpportunities(); return; }
	const thread = t.closest('[data-thread]');
	if (thread) { activeThread = thread.dataset.thread; renderMessages(); return; }
	if (t.closest('[data-open-opportunity]')) $('#opportunity-dialog').showModal();
	if (t.closest('[data-close-dialog]')) $('#opportunity-dialog').close();
});

document.addEventListener('submit', event => {
	const form = event.target;
	if (form.id === 'composer') {
		event.preventDefault();
		const input = $('#composer-input'), text = input.value.trim();
		if (!text) return;
		conversations.find(c => c.id === activeThread).messages.push({ from: 'me', text, time: new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }) });
		renderMessages();
		$('#composer-input').focus();
	} else if (form.id === 'opportunity-form') {
		event.preventDefault();
		const data = new FormData(form);
		opportunities.unshift({ id: `o${Date.now()}`, title: data.get('title').trim(), location: data.get('location').trim() || 'Remote', type: data.get('type'), discipline: data.get('discipline'), posted: 'just now', applicants: 0, open: true });
		form.reset();
		$('#opportunity-dialog').close();
		oppFilter = 'all';
		go('opportunities');
		renderOpportunities();
		showToast('Opportunity posted.');
	} else if (form.id === 'company-form') {
		event.preventDefault();
		const data = new FormData(form);
		['name', 'website', 'size', 'location', 'about'].forEach(key => { company[key] = data.get(key).trim(); });
		company.visible = form.elements.visible.checked;
		updateCompanyUI();
		showToast('Company profile saved.');
	}
});

document.addEventListener('change', event => {
	const setting = event.target.closest('[data-setting]');
	if (!setting) return;
	settings[setting.dataset.setting] = setting.type === 'checkbox' ? setting.checked : setting.value;
	showToast('Setting saved.');
});

document.addEventListener('keydown', event => {
	if (event.key === '/' && currentPage === 'discover' && !appShell.hidden && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
		event.preventDefault();
		searchInput.focus();
	}
	if (event.key === 'Escape' && document.activeElement === searchInput) searchInput.blur();
});

/* ===== Landing <-> app ===== */
const landingPage = $('#home');
const appShell = $('#app-shell');

function openApp() {
	landingPage.hidden = true;
	appShell.hidden = false;
	const fromHash = location.hash.slice(1);
	showPage(pageTitles[fromHash] ? fromHash : 'discover');
	if (!pageTitles[fromHash]) history.replaceState(null, '', '#discover');
}

$$('[data-open-dashboard]').forEach(button => button.addEventListener('click', openApp));
$$('[data-show-home]').forEach(link => link.addEventListener('click', event => {
	event.preventDefault();
	appShell.hidden = true;
	landingPage.hidden = false;
	document.title = "GradBridge | Talent meets what's next";
	history.replaceState(null, '', '#home');
	window.scrollTo(0, 0);
}));

$('.topbar-date').textContent = fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' });
$$('.landing-footer small, .rail-footer span').forEach(el => { el.textContent = `© ${new Date().getFullYear()} GradBridge`; });
// Pages that are not built yet are hidden so every visible link works
['opportunities', 'events', 'messages', 'settings'].forEach(name => {
	const item = document.querySelector(`.nav-item[data-view="${name}"]`);
	if (item) item.style.display = 'none';
});
document.querySelector('#post-opportunity').style.display = 'none';

fillFilterOptions();
renderGraduates();
renderSuggestions();
updateUnread();
updateCompanyUI();
if (pageTitles[location.hash.slice(1)]) openApp();
