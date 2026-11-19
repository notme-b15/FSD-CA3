# Program 3 – Native Node.js utility (CO4)

No Express is used. The server uses Node's built-in `http` module.

## Run
```bash
cd program3-node-native
npm start
```
Test in browser: `http://localhost:3003/api/applications`

Create a record using curl:
```bash
curl -X POST http://localhost:3003/api/applications -H "Content-Type: application/json" -d "{\"studentName\":\"Mira Shah\",\"email\":\"mira@example.com\",\"company\":\"TCS\",\"position\":\"Developer\",\"cgpa\":8.6}"
```
Use PUT `/api/applications/ID` with `{"status":"Shortlisted"}` and DELETE `/api/applications/ID`.

## Concepts
- `http`: creates a basic HTTP server without Express.
- `fs`: reads and writes JSON records.
- `path`: safely builds the data file path.
- Streams: GET response reads the JSON file with `createReadStream`.
- EventEmitter: emits `recordAdded` and logs a notification.
- Error handling: invalid JSON, invalid fields, missing record and unknown route.
