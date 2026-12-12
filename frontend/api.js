const API_BASE_URL = "https://0lr6w66jj0.execute-api.us-east-1.amazonaws.com"; // Paste deployed HTTP API invoke URL, without trailing slash.
async function apiRequest(endpoint, options = {}) {
  if (!API_BASE_URL) throw new Error('BeaconIQ API has not been connected yet.');
  const response = await fetch(API_BASE_URL + endpoint, {...options, headers:{'Content-Type':'application/json', ...options.headers}});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `API error: ${response.status}`);
  return data;
}
const post = (path, data) => apiRequest(path,{method:'POST',body:JSON.stringify(data)});
const getAssignments = () => apiRequest('/assignments');
const createAssignment = data => post('/assignments',data);
const updateAssignment = (id,data) => apiRequest('/assignments/'+encodeURIComponent(id),{method:'PUT',body:JSON.stringify(data)});
const deleteAssignment = id => apiRequest('/assignments/'+encodeURIComponent(id),{method:'DELETE'});
const getFlashcards = () => apiRequest('/flashcards');
const createFlashcard = data => post('/flashcards',data);
const searchInternships = (keyword,location) => apiRequest('/internships?'+new URLSearchParams({keyword,location}));
const saveInternship = data => post('/internships/save',data);
const getSavedInternships = () => apiRequest('/internships/save');
const generateStudyPlan = data => post('/study-plan',data);
const generateFlashcards = notes => post('/flashcards/generate',{notes});
const askAI = prompt => post('/ai-assistant',{prompt});
