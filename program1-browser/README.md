# Program 1 – Browser-based placement interface (CO1, CO2)

## Run
1. Open this folder in VS Code.
2. Install the VS Code Live Server extension, or run `npx serve .` from this folder.
3. Open the local URL printed by the server. Do not open `index.html` directly because browser Fetch may block local file access.
4. Add a record, search, sort, update status and delete a record.

## Concepts demonstrated
- DOM selection and creation: `querySelector`, `createElement`, `replaceChildren`.
- Event handling: `submit`, `click`, `input`, `change`.
- Validation: HTML `required`, `type=email`, `min`, `max`, plus JavaScript checks.
- Fetch API with `async/await`, GET method and JSON response.
- POST request configuration and JSON serialization are logged as a demonstration. The JSON file is static, so it cannot persist POST requests. Programs 4 and 5 implement actual API writes.

## HTTP/JSON example
GET `sample-data.json` returns a JSON array. A real POST request uses:
`POST /api/applications`, `Content-Type: application/json`, and a JSON body such as
`{"studentName":"Isha Rao","email":"isha@example.com","company":"Wipro","position":"Developer","cgpa":8.4}`.
