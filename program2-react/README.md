# Program 2 – React placement application (CO3)

## Run in VS Code terminal
```bash
cd program2-react
npm install
npm run dev
```
Open the Vite URL, normally `http://localhost:5173`.

## Concepts
- Functional components: `ApplicationForm`, `ApplicationList`, `Home`, `About`.
- JSX: HTML-like syntax inside JavaScript.
- Props: parent passes `onAdd`, `applications`, and `onStatus`.
- `useState`: stores form values and application records.
- `useEffect`: saves application records to browser localStorage when state changes.
- Conditional rendering: shows an empty-state message when there are no records.
- Event handling: `onChange`, `onSubmit`, `onClick`.
- React Router: Home, Applications and About routes.
