const hoursElement = document.getElementById('hours');
const minutesElement = document.getElementById('minutes');
const secondsElement = document.getElementById('seconds');
const ampmElement = document.getElementById('ampm');
const formatToggleBtn = document.getElementById('format-toggle');
const themeToggleBtn = document.getElementById('theme-toggle');

let is24HourFormat = false;
let isDarkMode = false;

function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    
    let ampm = '';

    if (!is24HourFormat) {
        ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
    } else {
        ampm = '';
    }

    hoursElement.textContent = String(hours).padStart(2, '0');
    minutesElement.textContent = String(minutes).padStart(2, '0');
    secondsElement.textContent = String(seconds).padStart(2, '0');
    ampmElement.textContent = ampm;

    if (is24HourFormat) {
        ampmElement.style.display = 'none';
    } else {
        ampmElement.style.display = 'inline';
    }
}

function toggleFormat() {
    is24HourFormat = !is24HourFormat;
    formatToggleBtn.textContent = is24HourFormat ? '12h Format' : '24h Format';
    updateClock();
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode');
    themeToggleBtn.textContent = isDarkMode ? 'Light Mode' : 'Dark Mode';
}

formatToggleBtn.addEventListener('click', toggleFormat);
themeToggleBtn.addEventListener('click', toggleTheme);

updateClock();
setInterval(updateClock, 1000);
