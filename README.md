# plocale-cli

Small TypeScript CLI that finds prompt files with more than one writing script. I built it while learning how Unicode ranges work in JavaScript.

## Run

```sh
node --experimental-strip-types src/cli.ts prompts/ --min-ratio 0.2
```

The output shows the file, line number, script counts, and the original line. A summary prints the total script counts for the scan.

## Test

```sh
npm test
```
