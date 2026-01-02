export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";


interface RequestOptions extends RequestInit {
    auth?: boolean;
}

export async function apiFetch(endpoint: string, options: RequestOptions = {}) {
    const { auth = true, headers, ...rest } = options;

    const mergedHeaders = new Headers(headers);
    if (!mergedHeaders.has('Content-Type')) {
        mergedHeaders.set('Content-Type', 'application/json');
    }

    if (auth) {
        const token = localStorage.getItem('token');
        if (token) {
            mergedHeaders.set('Authorization', `Bearer ${token}`);
        }
    }

    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

    // Diagnostic Log for 404 tracing
    if (endpoint.includes('detailed-briefing') || endpoint.includes('strategy-advisor')) {
        console.log(`[apiFetch] Tactical Link: ${url} (Base: ${API_BASE_URL})`);
    }

    try {
        const response = await fetch(url, {
            ...rest,
            headers: mergedHeaders,
        });

        if (response.status === 401) {
            localStorage.removeItem('token');
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
            throw new Error("Session expired. Please log in again.");
        }

        if (!response.ok) {
            let errorMessage = `API Error: ${response.status} ${response.statusText}`;
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.error || errorMessage;
            } catch (e) {
                // Ignore parse errors
            }
            throw new Error(errorMessage);
        }


        return await response.json();
    } catch (error: any) {
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
            throw new Error("Unable to connect to the game server. Please ensure the backend is running.");
        }
        throw error;
    }
}

