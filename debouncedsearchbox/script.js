const searchInput = document.getElementById('search-input');
const resultsContainer = document.getElementById('results-container');
const loadingSpinner = document.getElementById('loading-spinner');

// Debounce Implementation
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

let abortController = null;

async function performSearch(query) {
    // Clear previous results and handle empty query
    if (!query) {
        resultsContainer.innerHTML = '';
        resultsContainer.classList.remove('has-results');
        return;
    }

    // Cancel previous request if it exists
    if (abortController) {
        abortController.abort();
    }
    abortController = new AbortController();
    const signal = abortController.signal;

    // Show loading spinner
    loadingSpinner.classList.remove('hidden');

    try {
        const response = await fetch(`https://dummyjson.com/products/search?q=${query}`, { signal });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        renderResults(data.products);

    } catch (error) {
        if (error.name === 'AbortError') {
            console.log('Fetch aborted');
        } else {
            console.error('Fetch error:', error);
            resultsContainer.innerHTML = `<div class="no-results">Error fetching data. Please try again.</div>`;
            resultsContainer.classList.add('has-results');
        }
    } finally {
        // Only hide spinner if this request wasn't aborted (or if we are the current controller)
        // If we were aborted, a new request likely started which should keep the spinner
        if (!signal.aborted) {
            loadingSpinner.classList.add('hidden');
        }
    }
}

function renderResults(products) {
    resultsContainer.innerHTML = '';

    if (products.length === 0) {
        resultsContainer.innerHTML = '<div class="no-results">No products found</div>';
        resultsContainer.classList.add('has-results');
        return;
    }

    products.forEach(product => {
        const div = document.createElement('div');
        div.classList.add('result-item');
        div.textContent = product.title;
        resultsContainer.appendChild(div);
    });
    resultsContainer.classList.add('has-results');
}

// Attach debounced event listener
const debouncedSearch = debounce((e) => performSearch(e.target.value.trim()), 500);

searchInput.addEventListener('input', debouncedSearch);
