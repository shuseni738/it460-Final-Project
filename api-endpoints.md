# BeaconIQ API
HTTP API payload version 2.0. JSON requests and responses.
- GET /assignments; POST /assignments {title,course,due,status}
- PUT /assignments/{id}; DELETE /assignments/{id}
- GET /flashcards; POST /flashcards {question,answer}
- POST /flashcards/generate {notes} returns {answer}
- GET /internships?keyword=IT&location=Boston
- POST /internships/save {title,company,location,url}
- GET /internships/save (added to retrieve saved listings)
- POST /study-plan {prompt} returns {answer}
- POST /ai-assistant {prompt} returns {answer}
