
// this file contains functions to interact with the final project API endpoints 
// It will be used by the frontend to fetch and send data to the backend

const API_BASE_URL = ""; 

async function apiRequest(endpoint, options = {}) {
    if (!API_BASE_URL) {
        throw new Error("BeaconIQ API has not been connected yet.");
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            },
            ...options
        }
    );

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    return response.json();
}

// Assignments
async function getAssignments() {
    return apiRequest("/assignments");
}

async function createAssignment(assignment) {
    return apiRequest("/assignments", {
        method: "POST",
        body: JSON.stringify(assignment)
    });
}

// Flashcards
async function getFlashcards() {
    return apiRequest("/flashcards");
}

async function createFlashcard(flashcard) {
    return apiRequest("/flashcards", {
        method: "POST",
        body: JSON.stringify(flashcard)
    });
}

// Internships
async function searchInternships(keyword, location) {
    const params = new URLSearchParams({
        keyword,
        location
    });

    return apiRequest(`/internships?${params}`);
}

// AI features
async function generateStudyPlan(studentData) {
    return apiRequest("/study-plan", {
        method: "POST",
        body: JSON.stringify(studentData)
    });
}

async function generateFlashcards(notes) {
    return apiRequest("/flashcards/generate", {
        method: "POST",
        body: JSON.stringify({ notes })
    });
}
