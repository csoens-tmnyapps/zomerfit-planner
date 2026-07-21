// PWA Registration and Updates

export function registerServiceWorker(): void {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('ServiceWorker registration successful');
          
          // Check for updates
          registration.onupdatefound = () => {
            const installingWorker = registration.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (installingWorker.state === 'installed') {
                  if (navigator.serviceWorker.controller) {
                    // New update available
                    console.log('New content available; please refresh.');
                    showUpdateNotification();
                  } else {
                    // Content cached for offline use
                    console.log('Content cached for offline use.');
                  }
                }
              };
            }
          };
        })
        .catch((error) => {
          console.error('ServiceWorker registration failed:', error);
        });
    });
  }
}

function showUpdateNotification(): void {
  // Create a notification element
  const updateNotification = document.createElement('div');
  updateNotification.className = 'update-notification';
  updateNotification.innerHTML = `
    <div class="update-content">
      <span>Nieuwe versie beschikbaar</span>
      <button class="primary-button" id="refreshButton">Vernieuwen</button>
    </div>
  `;
  updateNotification.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 20px;
    right: 20px;
    z-index: 1000;
    padding: 16px;
    background: #17211b;
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  `;
  
  document.body.appendChild(updateNotification);
  
  const refreshButton = updateNotification.querySelector('#refreshButton');
  refreshButton?.addEventListener('click', () => {
    window.location.reload();
  });
  
  // Auto-dismiss after 10 seconds
  setTimeout(() => {
    updateNotification.remove();
  }, 10000);
}

// Check if app is running as PWA
export function isPWA(): boolean {
  return window.matchMedia('(display-mode: standalone)').matches || 
         window.matchMedia('(display-mode: window-controls-overlay)').matches;
}

// Install prompt for PWA
export function setupPWAInstallPrompt(): void {
  let deferredPrompt: BeforeInstallPromptEvent | null = null;
  
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    
    // Show install button
    const installButton = document.createElement('button');
    installButton.className = 'pwa-install-button';
    installButton.textContent = 'Installeer App';
    installButton.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 1000;
      padding: 12px 20px;
      background: #0f766e;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    
    document.body.appendChild(installButton);
    
    installButton.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
          console.log('User accepted the install prompt');
        } else {
          console.log('User dismissed the install prompt');
        }
        deferredPrompt = null;
        installButton.remove();
      }
    });
  });
  
  window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    // Remove install button if it exists
    const installButton = document.querySelector('.pwa-install-button');
    installButton?.remove();
  });
}
