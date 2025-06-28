// Load header content dynamically
function loadHeader() {
    const headerPlaceholder = document.getElementById("header-placeholder");
    const mobileMenu = document.getElementById("mobile-menu");
    
    if (!headerPlaceholder || !mobileMenu) return;
    
    fetch("components/header.html")
        .then(response => response.text())
        .then(data => {
            // Create a temporary container to parse the HTML
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = data;
            
            // Extract desktop header content
            const desktopHeader = tempDiv.querySelector('.desktop-header');
            if (desktopHeader) {
                headerPlaceholder.innerHTML = desktopHeader.innerHTML;
            }
            
            // Extract mobile menu content
            const mobileMenuContent = tempDiv.querySelector('.mobile-menu');
            if (mobileMenuContent) {
                mobileMenu.innerHTML = mobileMenuContent.innerHTML;
            }
            
            // Trigger header loaded event
            const event = new CustomEvent('headerLoaded');
            document.dispatchEvent(event);
        })
        .catch(error => {
            console.error('Error loading header:', error);
        });
}

// Load header as soon as possible
if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", loadHeader);
} else {
    loadHeader();
}
