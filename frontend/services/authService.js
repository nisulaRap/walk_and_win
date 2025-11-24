import { API_BASE_URL } from '../constants/config';

const apiRequest = async (endpoint, options = {}) => {
  try {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers,
    };

    const config = {
      method: options.method || 'GET',
      headers: headers,
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, config);
    
    const responseText = await response.text();
    console.log('Response status:', response.status);
    console.log('Response body:', responseText);

    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText || 'Network error' };
      }
      
      const error = new Error(errorData.message || `HTTP error! status: ${response.status}`);
      error.data = errorData;
      error.status = response.status;
      throw error;
    }

    return responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    console.error('API Error:', error.message);
    if (error.data) console.error('Error data:', error.data);
    throw error;
  }
};

export const registerUser = async (username, email, password) => {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { username, email, password },
  });
};

export const loginUser = async (email, password) => {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
};

export const getCurrentUser = async (token) => {
  return apiRequest('/auth/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const updateUserProfile = async (userData, token) => {
  return apiRequest('/auth/updatedetails', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: userData,
  });
};

export const updateProfileImage = async (imageFile, token) => {
  try {
    console.log('=== UPLOAD PROFILE IMAGE ===');
    console.log('Image file:', imageFile);
    
    // Handle image removal
    if (imageFile.type === 'remove') {
      const url = `${API_BASE_URL}/auth/profile-image`;
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const responseText = await response.text();
      
      if (!response.ok) {
        let errorData;
        try {
          errorData = JSON.parse(responseText);
        } catch (e) {
          errorData = { message: responseText || 'Remove failed' };
        }
        
        const error = new Error(errorData.message || `HTTP error! status: ${response.status}`);
        error.data = errorData;
        error.status = response.status;
        throw error;
      }

      return responseText ? JSON.parse(responseText) : {};
    }

    // Handle image upload
    const formData = new FormData();
    formData.append('image', {
      uri: imageFile.uri,
      type: imageFile.type || 'image/jpeg',
      name: imageFile.fileName || `profile-${Date.now()}.jpg`
    });

    const url = `${API_BASE_URL}/auth/profile-image`;
    console.log('Upload URL:', url);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const responseText = await response.text();
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch (e) {
        errorData = { message: responseText || 'Upload failed' };
      }
      
      const error = new Error(errorData.message || `HTTP error! status: ${response.status}`);
      error.data = errorData;
      error.status = response.status;
      throw error;
    }

    return responseText ? JSON.parse(responseText) : {};
  } catch (error) {
    console.error('Upload API Error:', error.message);
    if (error.data) console.error('Error data:', error.data);
    throw error;
  }
};

export const addToFavorites = async (routeData, token) => {
  console.log('=== ADD TO FAVORITES CALLED ===');
  console.log('Route data received:', routeData);
  console.log('Token received:', token ? 'Yes' : 'No');

  if (!routeData) {
    throw new Error('Route data is required');
  }
  
  if (!routeData.name) {
    throw new Error('Route name is required');
  }
  
  if (!routeData.origin || typeof routeData.origin.lat !== 'number' || typeof routeData.origin.lng !== 'number') {
    throw new Error('Valid origin coordinates are required');
  }

  if (!routeData.destination || typeof routeData.destination.lat !== 'number' || typeof routeData.destination.lng !== 'number') {
    throw new Error('Valid destination coordinates are required');
  }

  if (!token) {
    throw new Error('Authentication token is required');
  }

  const body = {
    name: routeData.name,
    description: routeData.description || '',
    type: routeData.type || 'green_area',
    origin: {
      lat: routeData.origin.lat,
      lng: routeData.origin.lng
    },
    destination: {
      lat: routeData.destination.lat,
      lng: routeData.destination.lng
    },
    waypoints: Array.isArray(routeData.waypoints) ? routeData.waypoints : []
  };

  console.log('Final body to send:', JSON.stringify(body, null, 2));

  return apiRequest('/favourites', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: body,
  });
};

export const getFavorites = async (token) => {
  if (!token) {
    throw new Error('Authentication token is required');
  }

  return apiRequest('/favourites', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const removeFavorite = async (routeId, token) => {
  if (!routeId) {
    throw new Error('Route ID is required');
  }
  
  if (!token) {
    throw new Error('Authentication token is required');
  }

  return apiRequest(`/favourites/${routeId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};