// Global variables
let allPlayers = [];
let filteredPlayers = [];
let currentPlayerToDelete = null;

// DOM elements
const playersGrid = document.getElementById('players-grid');
const nationalityFilter = document.getElementById('nationality-filter');
const clubFilter = document.getElementById('club-filter');
const priceFilter = document.getElementById('price-filter');
const resetFiltersBtn = document.getElementById('reset-filters');
const playerModal = document.getElementById('player-modal');
const deleteModal = document.getElementById('delete-modal');
const modalContent = document.getElementById('modal-content');
const closeModal = document.querySelector('.close');
const confirmDeleteBtn = document.getElementById('confirm-delete');
const cancelDeleteBtn = document.getElementById('cancel-delete');

// Statistics elements
const totalPlayersSpan = document.getElementById('total-players');
const totalValueSpan = document.getElementById('total-value');
const nationalitiesSpan = document.getElementById('nationalities');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadPlayers();
    setupEventListeners();
});

// Load players from JSON file
async function loadPlayers() {
    try {
        showLoading();
        const response = await fetch('players.json');
        const data = await response.json();
        allPlayers = data.players;
        filteredPlayers = [...allPlayers];
        
        populateFilters();
        displayPlayers();
        updateStats();
        hideLoading();
    } catch (error) {
        console.error('Error loading players:', error);
        showError('Failed to load players. Please try again.');
    }
}

// Show loading state
function showLoading() {
    playersGrid.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner"></i>
            <p>Loading football stars...</p>
        </div>
    `;
}

// Hide loading state
function hideLoading() {
    // Loading will be replaced by displayPlayers()
}

// Show error state
function showError(message) {
    playersGrid.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>Error</h3>
            <p>${message}</p>
        </div>
    `;
}

// Setup event listeners
function setupEventListeners() {
    // Filter event listeners
    nationalityFilter.addEventListener('change', applyFilters);
    clubFilter.addEventListener('change', applyFilters);
    priceFilter.addEventListener('change', applyFilters);
    resetFiltersBtn.addEventListener('click', resetFilters);
    
    // Modal event listeners
    closeModal.addEventListener('click', closePlayerModal);
    window.addEventListener('click', function(event) {
        if (event.target === playerModal) {
            closePlayerModal();
        }
        if (event.target === deleteModal) {
            closeDeleteModal();
        }
    });
    
    // Delete modal event listeners
    confirmDeleteBtn.addEventListener('click', confirmDelete);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
}

// Populate filter dropdowns
function populateFilters() {
    const nationalities = [...new Set(allPlayers.map(player => player.nationality))].sort();
    const clubs = [...new Set(allPlayers.map(player => player.club))].sort();
    
    // Populate nationality filter
    nationalities.forEach(nationality => {
        const option = document.createElement('option');
        option.value = nationality;
        option.textContent = nationality;
        nationalityFilter.appendChild(option);
    });
    
    // Populate club filter
    clubs.forEach(club => {
        const option = document.createElement('option');
        option.value = club;
        option.textContent = club;
        clubFilter.appendChild(option);
    });
}

// Apply filters
function applyFilters() {
    const nationalityValue = nationalityFilter.value;
    const clubValue = clubFilter.value;
    const priceValue = priceFilter.value;
    
    filteredPlayers = allPlayers.filter(player => {
        const nationalityMatch = !nationalityValue || player.nationality === nationalityValue;
        const clubMatch = !clubValue || player.club === clubValue;
        const priceMatch = !priceValue || isInPriceRange(player.marketValue, priceValue);
        
        return nationalityMatch && clubMatch && priceMatch;
    });
    
    displayPlayers();
    updateStats();
}

// Check if player's price is in the selected range
function isInPriceRange(playerPrice, priceRange) {
    if (!priceRange) return true;
    
    const [min, max] = priceRange.split('-').map(Number);
    return playerPrice >= min && playerPrice <= max;
}

// Reset all filters
function resetFilters() {
    nationalityFilter.value = '';
    clubFilter.value = '';
    priceFilter.value = '';
    
    filteredPlayers = [...allPlayers];
    displayPlayers();
    updateStats();
}

// Display players in the grid
function displayPlayers() {
    if (filteredPlayers.length === 0) {
        playersGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No Players Found</h3>
                <p>Try adjusting your filters to see more results.</p>
            </div>
        `;
        return;
    }
    
    playersGrid.innerHTML = filteredPlayers.map(player => createPlayerCard(player)).join('');
}

// Create a player card HTML
function createPlayerCard(player) {
    const formattedPrice = formatPrice(player.marketValue);
    
    return `
        <div class="player-card" data-player-id="${player.id}">
            <img src="${player.image}" alt="${player.name}" class="player-image" onerror="this.src='https://via.placeholder.com/400x250/667eea/ffffff?text=Football+Player'">
            <div class="player-info">
                <h3 class="player-name">${player.name}</h3>
                <div class="player-nationality">
                    <i class="fas fa-flag"></i>
                    <span>${player.nationality}</span>
                </div>
                <div class="player-price">${formattedPrice}</div>
                <div class="player-actions">
                    <button class="btn btn-primary" onclick="showPlayerDetails(${player.id})">
                        <i class="fas fa-info-circle"></i> More
                    </button>
                    <button class="btn btn-danger" onclick="showDeleteConfirmation(${player.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Format price to readable format
function formatPrice(price) {
    if (price >= 1000000000) {
        return `€${(price / 1000000000).toFixed(1)}B`;
    } else if (price >= 1000000) {
        return `€${(price / 1000000).toFixed(1)}M`;
    } else if (price >= 1000) {
        return `€${(price / 1000).toFixed(0)}K`;
    } else {
        return `€${price}`;
    }
}

// Show player details modal
function showPlayerDetails(playerId) {
    const player = allPlayers.find(p => p.id === playerId);
    if (!player) return;
    
    const formattedPrice = formatPrice(player.marketValue);
    
    modalContent.innerHTML = `
        <div class="player-detail">
            <div class="player-detail-image-container">
                <img src="${player.image}" alt="${player.name}" class="player-detail-image" onerror="this.src='https://via.placeholder.com/400x400/667eea/ffffff?text=Football+Player'">
            </div>
            <div class="player-detail-info">
                <h2>${player.name}</h2>
                <div class="detail-item">
                    <span class="detail-label">Nationality:</span>
                    <span class="detail-value">${player.nationality}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Club:</span>
                    <span class="detail-value">${player.club}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Position:</span>
                    <span class="detail-value">${player.position}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Age:</span>
                    <span class="detail-value">${player.age} years</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Market Value:</span>
                    <span class="detail-value">${formattedPrice}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Height:</span>
                    <span class="detail-value">${player.height}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Weight:</span>
                    <span class="detail-value">${player.weight}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Preferred Foot:</span>
                    <span class="detail-value">${player.foot}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Contract Until:</span>
                    <span class="detail-value">${player.contractUntil}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Goals (Last Season):</span>
                    <span class="detail-value">${player.goals}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Assists (Last Season):</span>
                    <span class="detail-value">${player.assists}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Appearances (Last Season):</span>
                    <span class="detail-value">${player.appearances}</span>
                </div>
            </div>
        </div>
    `;
    
    playerModal.style.display = 'block';
}

// Close player details modal
function closePlayerModal() {
    playerModal.style.display = 'none';
}

// Show delete confirmation modal
function showDeleteConfirmation(playerId) {
    currentPlayerToDelete = playerId;
    deleteModal.style.display = 'block';
}

// Close delete confirmation modal
function closeDeleteModal() {
    deleteModal.style.display = 'none';
    currentPlayerToDelete = null;
}

// Confirm and execute player deletion
function confirmDelete() {
    if (currentPlayerToDelete === null) return;
    
    // Remove player from all arrays
    allPlayers = allPlayers.filter(player => player.id !== currentPlayerToDelete);
    filteredPlayers = filteredPlayers.filter(player => player.id !== currentPlayerToDelete);
    
    // Update display and stats
    displayPlayers();
    updateStats();
    
    // Close modal
    closeDeleteModal();
    
    // Show success message
    showNotification('Player deleted successfully!', 'success');
}

// Update statistics
function updateStats() {
    totalPlayersSpan.textContent = filteredPlayers.length;
    
    const totalValue = filteredPlayers.reduce((sum, player) => sum + player.marketValue, 0);
    totalValueSpan.textContent = formatPrice(totalValue);
    
    const uniqueNationalities = new Set(filteredPlayers.map(player => player.nationality)).size;
    nationalitiesSpan.textContent = uniqueNationalities;
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : '#3498db'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 500;
        animation: slideIn 0.3s ease;
    `;
    
    // Add animation keyframes
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // ESC key to close modals
    if (event.key === 'Escape') {
        if (playerModal.style.display === 'block') {
            closePlayerModal();
        }
        if (deleteModal.style.display === 'block') {
            closeDeleteModal();
        }
    }
});

// Add some additional CSS for notifications
const additionalStyles = `
    .notification {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    
    .notification i {
        font-size: 1.2rem;
    }
`;

if (!document.querySelector('#additional-styles')) {
    const style = document.createElement('style');
    style.id = 'additional-styles';
    style.textContent = additionalStyles;
    document.head.appendChild(style);
}
