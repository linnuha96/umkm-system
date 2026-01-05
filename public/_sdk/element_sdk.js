// public/_sdk/element_sdk.js - UI Helper SDK

(function() {
  window.elementSdk = {
    // Show/hide loading indicator
    showLoading(container) {
      const loadingHtml = `
        <div class="flex items-center justify-center py-12">
          <div class="loading-spinner"></div>
          <span class="ml-3 text-gray-500">Memuat data...</span>
        </div>
      `;
      if (container) {
        container.innerHTML = loadingHtml;
      }
    },

    // Show empty state
    showEmpty(container, message = 'Tidak ada data') {
      const emptyHtml = `
        <div class="flex flex-col items-center justify-center py-12">
          <svg class="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/>
          </svg>
          <p class="text-gray-500 text-sm">${message}</p>
        </div>
      `;
      if (container) {
        container.innerHTML = emptyHtml;
      }
    },

    // Confirm dialog
    confirm(message, onConfirm) {
      const confirmed = window.confirm(message);
      if (confirmed && onConfirm) {
        onConfirm();
      }
      return confirmed;
    },

    // Format number as currency
    formatCurrency(amount) {
      return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount || 0);
    },

    // Format date
    formatDate(dateStr) {
      if (!dateStr) return '-';
      return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    },

    // Format datetime
    formatDateTime(dateStr) {
      if (!dateStr) return '-';
      return new Date(dateStr).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    // Debounce function
    debounce(func, wait = 300) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    }
  };
})();