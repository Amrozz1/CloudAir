/* 
   CLOUD AIR - HOME PAGE
   Handles location input and navigation
*/

/**
  Function: setLocationAndNavigate
  Purpose: Gets user input location, saves it, and navigates to dashboard
  Called when: User clicks "Set Location & View Dashboard" button
 */
function setLocationAndNavigate() {
    // Get the input element by its ID
    const locationInput = document.getElementById('userLocation');
    
    // Get the trimmed value from the input field
    const location = locationInput.value.trim();
    
    // Check if user entered a location
    if (location) {
        // Save location to browser's localStorage for retrieval on dashboard page
        // localStorage.setItem stores data as key-value pairs
        localStorage.setItem('userLocation', location);
        
        // Navigate to dashboard page
        window.location.href = 'dashboard.html';
    } else {
        // If no location entered, show an alert to the user
        alert('Please enter your location before proceeding.');
        
        // Focus back on the input field for user convenience
        locationInput.focus();
    }
}

/**
 * Function: navigateToDashboard
 * Purpose: Go directly to dashboard without setting location
 * Called when: User clicks "View Dashboard" button
 */
function navigateToDashboard() {
    // Simply navigate to dashboard page
    // Dashboard will use default location if none is set
    window.location.href = 'dashboard.html';
}

/**
 * Event Listener: Enter key press on location input
 * Purpose: Allow users to press Enter to submit instead of clicking button
 * Improves user experience
 */
document.addEventListener('DOMContentLoaded', function() {
    // Wait for page to fully load before adding event listener
    
    // Get the location input element
    const locationInput = document.getElementById('userLocation');
    
    // Add event listener for 'keypress' event
    locationInput.addEventListener('keypress', function(event) {
        // Check if the pressed key is Enter (key code 13)
        if (event.key === 'Enter') {
            // Trigger the same function as the button click
            setLocationAndNavigate();
        }
    });
});