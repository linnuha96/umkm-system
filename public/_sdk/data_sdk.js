// public/_sdk/data_sdk.js - Frontend SDK untuk komunikasi dengan API

(function() {
  const API_BASE_URL = '/api/data';
  
  // Cache untuk menyimpan data
  let dataCache = [];
  let isLoading = false;

  window.dataSdk = {
    // Fetch all data
    async fetchAll() {
      if (isLoading) return { isOk: false, error: 'Already loading' };
      
      isLoading = true;
      try {
        const response = await fetch(`${API_BASE_URL}?action=list`);
        if (!response.ok) throw new Error('Failed to fetch data');
        
        const result = await response.json();
        if (result.success) {
          dataCache = result.data;
          
          // Update allData di window
          if (window.allData) {
            window.allData = [...dataCache];
          }
          
          return { isOk: true, data: dataCache };
        }
        return { isOk: false, error: result.error };
      } catch (error) {
        console.error('Fetch error:', error);
        return { isOk: false, error: error.message };
      } finally {
        isLoading = false;
      }
    },

    // Create new record
    async create(record) {
      try {
        const response = await fetch(`${API_BASE_URL}?action=create`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });

        if (!response.ok) throw new Error('Failed to create record');
        
        const result = await response.json();
        if (result.success) {
          // Generate temporary ID
          const newRecord = {
            ...record,
            __backendId: result.id.toString(),
            id: result.id
          };
          
          dataCache.push(newRecord);
          
          // Update allData
          if (window.allData) {
            window.allData.push(newRecord);
          }
          
          // Trigger re-render
          if (window.renderCurrentPage) {
            setTimeout(() => window.renderCurrentPage(), 300);
          }
          
          return { isOk: true, data: newRecord };
        }
        return { isOk: false, error: result.error };
      } catch (error) {
        console.error('Create error:', error);
        return { isOk: false, error: error.message };
      }
    },

    // Update record
    async update(record) {
      try {
        const response = await fetch(`${API_BASE_URL}?action=update`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });

        if (!response.ok) throw new Error('Failed to update record');
        
        const result = await response.json();
        if (result.success) {
          // Update cache
          const index = dataCache.findIndex(d => d.__backendId === record.__backendId);
          if (index !== -1) {
            dataCache[index] = record;
          }
          
          // Update allData
          if (window.allData) {
            const idx = window.allData.findIndex(d => d.__backendId === record.__backendId);
            if (idx !== -1) {
              window.allData[idx] = record;
            }
          }
          
          // Trigger re-render
          if (window.renderCurrentPage) {
            setTimeout(() => window.renderCurrentPage(), 300);
          }
          
          return { isOk: true };
        }
        return { isOk: false, error: result.error };
      } catch (error) {
        console.error('Update error:', error);
        return { isOk: false, error: error.message };
      }
    },

    // Delete record
    async delete(record) {
      try {
        const response = await fetch(`${API_BASE_URL}?action=delete`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });

        if (!response.ok) throw new Error('Failed to delete record');
        
        const result = await response.json();
        if (result.success) {
          // Remove from cache
          dataCache = dataCache.filter(d => d.__backendId !== record.__backendId);
          
          // Update allData
          if (window.allData) {
            window.allData = window.allData.filter(d => d.__backendId !== record.__backendId);
          }
          
          // Trigger re-render
          if (window.renderCurrentPage) {
            setTimeout(() => window.renderCurrentPage(), 300);
          }
          
          return { isOk: true };
        }
        return { isOk: false, error: result.error };
      } catch (error) {
        console.error('Delete error:', error);
        return { isOk: false, error: error.message };
      }
    },

    // Get cached data
    getData() {
      return dataCache;
    }
  };

  // Initialize on page load
  window.addEventListener('DOMContentLoaded', async () => {
    await window.dataSdk.fetchAll();
    
    // Initial render if function exists
    if (window.renderCurrentPage) {
      window.renderCurrentPage();
    }
  });
})();