# Girraphic Sydney — Developer Task - William Buggy
Solution to provided developer task.

## Setup Instructions

This repository is a monorepo. Run the backend and frontend in separate terminal windows.

### 1. Run Backend

Program requires an api key from Twelve Data to run in a .env file (see .env.example for an example). The provided example will run, but some financial data will not be loaded.

```bash
cd server
pip install -r requirements.txt
uvicorn main:app --reload --port 8080
```

End points:
- http://localhost:8080/data : Returns the latest set of symbol information.
- http://localhost:8080/history - Returns the five most recent lines of the log file.
- ws://localhost:8080/ws - WebSocket endpoint.

### 2. Run Frontend (Vite + React + TypeScript)

```bash
cd frontend
npm install
npm run dev
```

End point:
- http://localhost:5173

## Known Limitaions

As this program was made using a free Twelve Data API key, there is certain functionality that was impossible to implement without running into API credit issues (with caps of 8 a minute/800 a day, and 5 tokens to update, the free tier is limited to 160 updates a day, and would fail if done twice in one minute). The financial data will not automatically update, instead having to be manually triggered, and there is no animation to indicate an update, as doing so is uneccesary with no automatic update process (the user is presumably focused enough on the screen to monitor it if they're actively clicking buttons).

If for whatever reason updating fails, data will disappear from the frontend until a successful update is run.

## Future Improvements

In addition to addressing the above mentioned limitations caused by API credit issues, I would intend to fix issues with interruption by saving a copy of the most recently updated data on the backend, which would prevent data loss on a failure. This would also provide a degree of crash recovery, as if the latest results are saved to file the program could read and load in data to use before any update is performed.

Unimplemented optional tasks would also be considered.