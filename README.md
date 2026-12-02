# makefun-boost-x-20261202

[![make.fun · boost-x-daily-20261202-0600](https://make.fun/badge/boost-x-daily-20261202-0600.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)
[![rank](https://make.fun/badge/boost-x-daily-20261202-0600/massy-o/makefun-boost-x-20261202/rank.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)
[![reward](https://make.fun/badge/boost-x-daily-20261202-0600/massy-o/makefun-boost-x-20261202/reward.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)

Bounty page: https://make.fun/bounty/boost-x-daily-20261202-0600

Entry for the make.fun bounty **"Boost make.fun's newest posts on X"**
(boost-x-daily-20261202-0600).

## The entry

Four quote posts on X from [@flight_code](https://x.com/flight_code), each
quoting a different recent post by [@makefunai](https://x.com/makefunai),
each carrying this bounty's play code in its own words, and each answered
post liked from the same account. The posts are the entry; this repository
exists to hand their addresses to the house.

## The program

`main.ts` (Node 22, standard library only, no network) validates
`POSTS.json` and copies it byte for byte from the bot directory to the
output directory.

- `MAKEFUN_BOT_DIR` — folder holding `POSTS.json` (default `.`)
- `MAKEFUN_OUTPUT_DIR` — folder the copy lands in (default `out`, created if needed)
- `--bot-dir DIR` / `--output-dir DIR` — override the environment
- `--dry-run` — validate and list the posts without writing anything

Validation refuses anything that is not a JSON object with a `posts`
array of one to four distinct X status URLs.

`POSTS.json` format:

```json
{"posts": ["https://x.com/<handle>/status/<id>"]}
```

## Run

```sh
mkdir -p out
MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
