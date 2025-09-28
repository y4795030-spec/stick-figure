import { PexelsPhoto, PexelsVideo } from '../types';

const PEXELS_API_KEY = 'Put3cvjhQnfDr9AHTPYnlGiBFpM5j0rlKiDxJzqWYjKHagApw8RubC4A';
const PEXELS_API_BASE = 'https://api.pexels.com';

interface PexelsVideoResponse {
    page: number;
    per_page: number;
    total_results: number;
    url: string;
    videos: PexelsVideo[];
}
interface PexelsPhotoResponse {
    page: number;
    per_page: number;
    total_results: number;
    next_page: string;
    photos: PexelsPhoto[];
}


const pexelsFetch = async (endpoint: string) => {
    try {
        const response = await fetch(`${PEXELS_API_BASE}${endpoint}`, {
            headers: {
                Authorization: PEXELS_API_KEY,
            },
        });
        if (!response.ok) {
            let errorBody = 'Could not read error body.';
            try {
                // Try to get more specific error information from Pexels
                const body = await response.json();
                errorBody = body.error || JSON.stringify(body);
            } catch(e) {
                // Ignore if body isn't JSON or can't be read
            }
            throw new Error(`Pexels API error: ${response.status} ${response.statusText}. Details: ${errorBody}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Failed to fetch from Pexels:", error);
        throw error; // Re-throw the original or the newly constructed error
    }
};

export const searchPexelsVideos = async (
    query: string,
    orientation: 'landscape' | 'portrait' | 'square' = 'landscape',
    page = 1,
    per_page = 20,
): Promise<PexelsVideoResponse> => {
    const endpoint = `/videos/search?query=${encodeURIComponent(query)}&orientation=${orientation}&page=${page}&per_page=${per_page}`;
    const data = await pexelsFetch(endpoint);
    // Add a check to ensure the response has the expected structure
    if (!data.hasOwnProperty('videos')) {
        throw new Error("Pexels API returned an unexpected response for videos.");
    }
    return data;
};

export const searchPexelsPhotos = async (
    query: string,
    orientation: 'landscape' | 'portrait' | 'square' = 'landscape',
    size: 'large' | 'medium' | 'small' = 'large',
    page = 1,
    per_page = 20
): Promise<PexelsPhotoResponse> => {
    const endpoint = `/v1/search?query=${encodeURIComponent(query)}&orientation=${orientation}&size=${size}&page=${page}&per_page=${per_page}`;
     const data = await pexelsFetch(endpoint);
    if (!data.hasOwnProperty('photos')) {
        throw new Error("Pexels API returned an unexpected response for photos.");
    }
    return data;
};
