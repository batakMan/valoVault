> server@1.0.0 test
> jest --runInBand --forceExit

  console.log
    ◇ injected env (5) from .env // tip: ⌘ multiple files { path: ['.env.local', '.env'] }

      at _log (node_modules/dotenv/lib/main.js:131:11)

 PASS  tests/api.test.js (14.21 s)
  Auth
    √ registers user A (504 ms)
    √ registers user B (214 ms)
    √ rejects duplicate email (29 ms)
    √ rejects wrong password (182 ms)
  Lineups
    √ blocks creation without a token (16 ms)
    √ rejects a lineup with missing fields (19 ms)
    √ creates a lineup (31 ms)
    √ filters lineups by agent (59 ms)
    √ forbids another user from editing (403) (28 ms)
    √ toggles favorite (47 ms)
    √ lets the owner delete (31 ms)
  Matches and stats
    √ creates matches and computes stats (96 ms)
    √ keeps matches private between users (13 ms)

Test Suites: 1 passed, 1 total
Tests:       13 passed, 13 total
Snapshots:   0 total
Time:        16.756 s
Ran all test suites.