# CLI Configuration

`lyra-discover` is configured with command-line flags and environment variables. It does not read a configuration file or a `.env` file.

## Configuration Precedence

Values are resolved in this order (highest priority first):

1. **CLI flags**: `--provider`, `--model`, `--sources`, `--limit`, `--max-age`
2. **Environment variables**: `AI_PROVIDER`, `AI_MODEL`
3. **Defaults**: the provider is picked from whichever API key is set (OpenAI when both are set), and the model is `gpt-4o` for OpenAI or `claude-sonnet-4-20250514` for Anthropic

## Environment Variables

| Variable | Description | Values |
|----------|-------------|--------|
| `OPENAI_API_KEY` | OpenAI API key | `sk-...` |
| `ANTHROPIC_API_KEY` | Anthropic API key | `sk-ant-...` |
| `AI_PROVIDER` | Force a provider | `openai`, `anthropic` |
| `AI_MODEL` | Override the default model | `gpt-4o`, `claude-sonnet-4-20250514`, and so on |
| `GITHUB_TOKEN` | GitHub token that raises the GitHub search rate limit (optional) | `ghp_...` |

Set them in your shell:

```bash
export ANTHROPIC_API_KEY="sk-ant-..."
export GITHUB_TOKEN="ghp_..."
lyra-discover discover --limit 10
```

To keep them in a file, load the file with Node's own flag. The CLI does not load `.env` itself:

```bash
node --env-file=.env "$(which lyra-discover)" discover --limit 10
```

## CLI flags

Flags override the environment for one run.

```bash
# The environment says anthropic; this run uses OpenAI
lyra-discover discover --provider openai --model gpt-4o
```

| Flag | Applies to | Default |
|------|------------|---------|
| `-s, --sources <list>` | `discover` | `github,npm` |
| `-l, --limit <n>` | `discover` | `5` |
| `-a, --max-age <months>` | `discover` (GitHub only) | `12` |
| `-d, --dry-run` | `discover` | off |
| `-j, --json` | `discover`, `analyze-repo`, `analyze-npm` | off |
| `-p, --provider <name>` | all analysis commands | auto-detect |
| `-m, --model <name>` | all analysis commands | provider default |

## Check the setup

```bash
lyra-discover providers
```

Lists the providers whose API key is set and prints the override variables.

## Next Steps

- [Commands](/cli/commands) - every command and flag
- [Output Formats](/cli/output) - the JSON shape printed by `--json`
