# Bugs found and fixed

1. Bug found: All 13 Jest tests failed with "Missing required sub-document 'driver'" and hook timeouts
   Cause: A plain Node script (check.js) connected fine, so the problem was in the Jest environment, not the app or MongoDB
   Fix: Downgraded to Nodejs 22.22.0 from 26v; Added "jest": { "testEnvironment": "node" } as a top-level section in package.json
   Commit: fix: configure Jest node environment