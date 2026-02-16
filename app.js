/* 
   KodNest Premium Job Notification Tracker
   Logic for Dashboard, Saved Jobs, and Filtering
*/

document.addEventListener('DOMContentLoaded', () => {

    // Page Detection
    const isDashboard = window.location.pathname.includes('dashboard.html');
    const isSavedPage = window.location.pathname.includes('saved.html');

    // State
    const savedJobsKey = 'kodnest_saved_jobs';

    // Icons
    const ICONS = {
        location: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
        salary: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
        experience: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
        briefcase: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>`
    };

    // Helper: Get Saved Jobs
    function getSavedJobs() {
        return JSON.parse(localStorage.getItem(savedJobsKey) || '[]');
    }

    // Helper: Is Job Saved?
    function isJobSaved(id) {
        const saved = getSavedJobs();
        return saved.includes(id);
    }

    // Toggle Save
    window.toggleSave = function (id) {
        let saved = getSavedJobs();
        if (saved.includes(id)) {
            saved = saved.filter(jobId => jobId !== id);
        } else {
            saved.push(id);
        }
        localStorage.setItem(savedJobsKey, JSON.stringify(saved));

        // Re-render based on page
        if (isDashboard) {
            renderJobs(getFilteredJobs());
        } else if (isSavedPage) {
            renderSavedJobs();
        }
    };

    // Open Modal
    window.openModal = function (id) {
        const job = JOBS_DATA.find(j => j.id === id);
        if (!job) return;

        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'modal-overlay';
        modalOverlay.onclick = (e) => {
            if (e.target === modalOverlay) closeModal();
        };

        const modalContent = `
            <div class="modal-content card">
                <div class="modal-header">
                    <div>
                        <h2>${job.title}</h2>
                        <h3 style="color: var(--text-secondary)">${job.company}</h3>
                    </div>
                    <button class="btn btn-secondary btn-sm" onclick="closeModal()">✕</button>
                </div>
                <div class="modal-body">
                    <div class="job-meta-grid">
                        <div class="meta-item">${ICONS.location} ${job.location} (${job.mode})</div>
                        <div class="meta-item">${ICONS.salary} ${job.salaryRange}</div>
                        <div class="meta-item">${ICONS.experience} ${job.experience}</div>
                        <div class="meta-item">${ICONS.briefcase} Posted ${job.postedDaysAgo} days ago</div>
                    </div>
                    <div class="tags-container" style="margin: 16px 0;">
                        ${job.skills.map(skill => `<span class="tag">${skill}</span>`).join('')}
                    </div>
                    <p style="white-space: pre-wrap;">${job.description}</p>
                </div>
                <div class="modal-footer button-group">
                    <a href="${job.applyUrl}" target="_blank" class="btn btn-primary btn-full">Apply Now</a>
                    <button class="btn btn-secondary btn-full" onclick="toggleSave(${job.id}); closeModal();">
                        ${isJobSaved(job.id) ? 'Unsave Job' : 'Save Job'}
                    </button>
                </div>
            </div>
        `;

        modalOverlay.innerHTML = modalContent;
        document.body.appendChild(modalOverlay);
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    };

    window.closeModal = function () {
        const overlay = document.querySelector('.modal-overlay');
        if (overlay) overlay.remove();
        document.body.style.overflow = '';
    };

    // Render Job Card
    function createJobCard(job) {
        const saved = isJobSaved(job.id);
        const card = document.createElement('div');
        card.className = 'job-card card';

        card.innerHTML = `
            <div class="job-card-header">
                <div>
                    <h3 class="job-title">${job.title}</h3>
                    <p class="job-company">${job.company}</p>
                </div>
                <span class="source-badge badge-${job.source.toLowerCase().replace(/\s/g, '')}">${job.source}</span>
            </div>
            
            <div class="job-meta">
                <span>${ICONS.location} ${job.location} • ${job.mode}</span>
                <span>${ICONS.salary} ${job.salaryRange}</span>
                <span>${ICONS.experience} ${job.experience}</span>
            </div>
            
            <div class="job-footer">
                <span class="posted-date">${job.postedDaysAgo === 0 ? 'Today' : job.postedDaysAgo + ' days ago'}</span>
                <div class="card-actions">
                    <button class="btn btn-secondary btn-sm" onclick="openModal(${job.id})">View</button>
                    <button class="btn ${saved ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="toggleSave(${job.id})">
                        ${saved ? 'Saved' : 'Save'}
                    </button>
                    <a href="${job.applyUrl}" target="_blank" class="btn btn-primary btn-sm">Apply</a>
                </div>
            </div>
        `;
        return card;
    }

    // Filter Logic
    function getFilteredJobs() {
        if (!isDashboard) return [];

        const searchVal = document.getElementById('search-input')?.value.toLowerCase() || '';
        const locations = document.getElementById('filter-location')?.value || 'All';
        const mode = document.getElementById('filter-mode')?.value || 'All';
        const exp = document.getElementById('filter-exp')?.value || 'All';
        const source = document.getElementById('filter-source')?.value || 'All';

        return JOBS_DATA.filter(job => {
            const matchesSearch = job.title.toLowerCase().includes(searchVal) || job.company.toLowerCase().includes(searchVal);
            const matchesLoc = locations === 'All' || job.location === locations; // Basic exact match for now, ideally includes
            const matchesMode = mode === 'All' || job.mode === mode;
            const matchesExp = exp === 'All' || job.experience === exp;
            const matchesSource = source === 'All' || job.source === source;

            return matchesSearch && matchesLoc && matchesMode && matchesExp && matchesSource;
        });
    }

    // Render Functions
    function renderJobs(jobs) {
        const container = document.getElementById('jobs-container');
        if (!container) return;

        container.innerHTML = '';

        if (jobs.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔍</div>
                    <p class="empty-state-text">No jobs found matching your filters.</p>
                </div>
            `;
            return;
        }

        jobs.forEach(job => {
            container.appendChild(createJobCard(job));
        });
    }

    function renderSavedJobs() {
        const container = document.getElementById('saved-jobs-container');
        if (!container) return;

        const savedIds = getSavedJobs();
        const savedJobObjects = JOBS_DATA.filter(job => savedIds.includes(job.id));

        container.innerHTML = '';

        if (savedJobObjects.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔖</div>
                    <p class="empty-state-text">Your curated collection will appear here.</p>
                </div>
            `;
            return;
        }

        savedJobObjects.forEach(job => {
            container.appendChild(createJobCard(job));
        });
    }

    // Event Listeners for Filters
    if (isDashboard) {
        ['search-input', 'filter-location', 'filter-mode', 'filter-exp', 'filter-source'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', () => {
                renderJobs(getFilteredJobs());
            });
        });

        // Initial Render
        renderJobs(JOBS_DATA);
    }

    if (isSavedPage) {
        renderSavedJobs();
    }
});
