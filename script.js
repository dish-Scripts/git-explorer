const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const mainContent = document.getElementById('main-content');

const GITHUB_API_URL = 'https://api.github.com';

// --- DISPLAY FUNCTIONS ---

function displayUserProfile(user) {
    return `
        <div class="profile-card">
            <img src="${user.avatar_url}" alt="${user.login} avatar">
            <div class="profile-info">
                <h2>${user.name || user.login}</h2>
                <p class="username">@${user.login}</p>
                <p class="bio">${user.bio || 'This user has no bio.'}</p>
                <div class="profile-stats">
                    <span><strong>${user.followers}</strong> Followers</span>
                    <span><strong>${user.following}</strong> Following</span>
                    <span><strong>${user.public_repos}</strong> Repos</span>
                </div>
            </div>
        </div>
    `;
}

function displayRepos(repos) {
    // If there are no repos, return an empty string
    if (repos.length === 0) {
        return '';
    }

    // Sort repos by stars and get top 8
    const topRepos = repos
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 8);

    const repoCards = topRepos.map(repo => `
        <div class="repo-card">
            <div>
                <h3><a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h3>
                <p>${repo.description || 'No description provided.'}</p>
            </div>
            <div class="repo-stats">
                <span>${repo.language || 'N/A'}</span>
                <span>⭐ ${repo.stargazers_count}</span>
                <span> forks: ${repo.forks_count}</span>
            </div>
        </div>
    `).join('');

    return `
        <h2 class="repos-section-title">Top Repositories</h2>
        <div class="repos-grid">${repoCards}</div>
    `;
}

function displayError(message) {
    mainContent.innerHTML = `<p class="error-message">${message}</p>`;
}

function displayLoading(isLoading) {
    if (isLoading) {
        mainContent.innerHTML = '<div class="loader"></div>';
    } else {
        // Clear loader if content is about to be rendered
        mainContent.innerHTML = '';
    }
}

// --- API FETCH FUNCTIONS ---

async function fetchGitHubData(username) {
    displayLoading(true);
    try {
        const [userResponse, reposResponse] = await Promise.all([
            fetch(`${GITHUB_API_URL}/users/${username}`),
            fetch(`${GITHUB_API_URL}/users/${username}/repos`)
        ]);

        if (!userResponse.ok) {
            throw new Error('User not found');
        }

        const userData = await userResponse.json();
        const reposData = await reposResponse.json();
        
        displayLoading(false);

        // Build the complete HTML to inject at once
        const fullHTML = displayUserProfile(userData) + displayRepos(reposData);
        mainContent.innerHTML = fullHTML;

    } catch (error) {
        displayLoading(false);
        displayError(error.message);
    }
}

// --- EVENT LISTENER ---

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const username = searchInput.value.trim();
    if (username) {
        fetchGitHubData(username);
    }
});

/* ---- particles.js config ---- */
particlesJS("particles-js", {
  "particles": {
    "number": { "value": 80, "density": { "enable": true, "value_area": 800 } },
    "color": { "value": "#ffffff" },
    "shape": { "type": "circle", },
    "opacity": { "value": 0.5, "random": false, },
    "size": { "value": 3, "random": true, },
    "line_linked": { "enable": true, "distance": 150, "color": "#ffffff", "opacity": 0.4, "width": 1 },
    "move": { "enable": true, "speed": 2, "direction": "none", "random": false, "straight": false, "out_mode": "out", "bounce": false, }
  },
  "interactivity": {
    "detect_on": "canvas",
    "events": { "onhover": { "enable": true, "mode": "grab" }, "onclick": { "enable": true, "mode": "push" }, "resize": true },
    "modes": { "grab": { "distance": 140, "line_linked": { "opacity": 1 } }, "push": { "particles_nb": 4 } }
  },
  "retina_detect": true
});
