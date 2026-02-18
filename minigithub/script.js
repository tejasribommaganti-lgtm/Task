const APIURL = 'https://api.github.com/users/';

const main = document.getElementById('main');
const form = document.getElementById('form');
const search = document.getElementById('search');

async function getUser(username) {
    try {
        const res = await fetch(APIURL + username);
        if (!res.ok) {
            if (res.status === 404) {
                throw new Error('404');
            }
            throw new Error(res.status);
        }
        const data = await res.json();
        createUserCard(data);
        getRepos(username);
    } catch (err) {
        if (err.message === '404') {
            createErrorCard('No profile with this username');
        } else {
            createErrorCard('Problem fetching user');
            console.error(err);
        }
    }
}

async function getRepos(username) {
    try {
        const res = await fetch(APIURL + username + '/repos?sort=created');
        if (!res.ok) throw new Error('Problem fetching repos');
        const data = await res.json();
        addReposToCard(data);
    } catch (err) {
        console.error(err);
    }
}

function createUserCard(user) {
    const userID = user.name || user.login;
    const userBio = user.bio ? `<p>${user.bio}</p>` : '';
    const cardHTML = `
    <div class="card">
        <div>
            <img src="${user.avatar_url}" alt="${user.name}" class="avatar">
        </div>
        <div class="user-info">
            <h2>${userID}</h2>
            ${userBio}
            <ul>
                <li>${user.followers} <strong>Followers</strong></li>
                <li>${user.following} <strong>Following</strong></li>
                <li>${user.public_repos} <strong>Repos</strong></li>
            </ul>
            <div id="repos"></div>
        </div>
    </div>
    `;
    main.innerHTML = cardHTML;
}

function createErrorCard(msg) {
    const cardHTML = `
        <div class="card error-card">
            <h1>${msg}</h1>
        </div>
    `;
    main.innerHTML = cardHTML;
}

function addReposToCard(repos) {
    const reposEl = document.getElementById('repos');

    repos
        .slice(0, 5) // Take only first 5 repos
        .forEach(repo => {
            const repoEl = document.createElement('a');
            repoEl.classList.add('repo');
            repoEl.href = repo.html_url;
            repoEl.target = '_blank';
            repoEl.innerText = repo.name;

            reposEl.appendChild(repoEl);
        });
}

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const user = search.value;

    if (user) {
        getUser(user);
        search.value = '';
    }
});
