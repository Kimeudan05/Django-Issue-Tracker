import axios from 'axios'
import { API_BASE_URL } from '../utils/constants'

// create axios instance
const api = axios.create({
    baseURL: API_BASE_URL || 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
    }
})


// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
);


// Response interceptor to handle token refresh
api.interceptors.request.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config

        // If error is 401 and we havent tried refreshing yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true

            try {
                const refreshToken = localStorage.getItem('refresh_token')
                if (!refreshToken) {
                    //No refresh token, logout user
                    localStorage.removeItem('access_token')
                    localStorage.removeItem('refresh_token')
                    window.location.href = '/login'
                    return Promise.reject(error)
                }

                // Try refreshing the token
                const response = await axios.post(`${API_BASE_URL || 'http://localhost:8000/api'}/auth/token/refresh/`,
                    { refresh: refreshToken }
                );

                const { access } = response.data

                // Store new token 
                localStorage.setItem('access_token', access)

                //update original request with new token
                originalRequest.headers.Authorization = `Bearer ${access}`

                // Retry the original request

                return api(originalRequest)
            } catch (refreshError) {
                //Refresh  failed, logout user
                localStorage.removeItem('access_token')
                localStorage.removeItem('refresh_token')
                localStorage.removeItem('user')
                window.location.href = '/login'
                return Promise.reject(refreshError)
            }
        }

        return Promise.reject(error)
    }
);

export default api;