# AI Providers

Lyra Tool Discovery sends each discovered tool to an AI provider, which picks the best plugin template and writes the plugin config. Two providers are supported: OpenAI and Anthropic. Nothing else is implemented, so there is no OpenRouter or custom endpoint option.

## Defaults

| Provider | Default model | Key |
|----------|---------------|-----|
| OpenAI | `gpt-4o` | `OPENAI_API_KEY` |
| Anthropic | `claude-sonnet-4-20250514` | `ANTHROPIC_API_KEY` |

Any other model name your account can use is accepted as a string. The library does not check it, so a wrong name fails at the provider with the provider's own error.

## Configuration

### Environment variables

```bash
export OPENAI_API_KEY="sk-..."
export ANTHROPIC_API_KEY="sk-ant-..."

# Force a provider when both keys are set
export AI_PROVIDER="anthropic"

# Override the model. It applies to whichever provider is selected,
# so set it only together with a matching provider.
export AI_MODEL="claude-sonnet-4-20250514"
```

### CLI flags

```bash
lyra-discover discover --provider openai --model gpt-4o
lyra-discover discover --provider anthropic --model claude-sonnet-4-20250514
```

`--provider` and `--model` are accepted by `discover`, `analyze-repo` and `analyze-npm`.

### Programmatic

```typescript
import { ToolDiscovery } from '@nirholas/lyra-tool-discovery';

const discovery = new ToolDiscovery({
  provider: 'anthropic',
  model: 'claude-sonnet-4-20250514',
  apiKey: process.env.MY_ANTHROPIC_KEY, // optional, defaults to ANTHROPIC_API_KEY
});
```

All three fields are optional. `apiKey` takes precedence over the environment variable of the selected provider.

## How the provider is chosen

When no provider is passed, the first rule that matches wins:

1. `AI_PROVIDER` is `openai` or `anthropic` (case-insensitive).
2. Only one of `OPENAI_API_KEY` and `ANTHROPIC_API_KEY` is set: that provider.
3. Both are set: OpenAI.
4. Neither is set: Anthropic.

The model is the one passed in, else `AI_MODEL`, else the provider default.

Check what the environment gives you:

```bash
lyra-discover providers
```

It lists the providers that have a key set, or says that no key was found, and then prints the override options.

## Keys are checked on first use

The AI client is built the first time a tool is analyzed. A missing key therefore does not stop `--dry-run`, which never reaches the AI. When a key is missing at analysis time, the CLI prints `Missing or invalid API key for <provider>. Set <ENV_VAR> environment variable.` and exits with code 1. In code the same condition throws `APIKeyError`.

## Errors

Provider errors are not rewrapped: an invalid key, an unknown model, an exhausted quota or a rate limit surfaces as the provider SDK's own error. In `discover()` a failure on one tool is logged as `Failed to analyze: ...` and the run continues with the next tool. `analyzeGitHubRepo()` and `analyzeNpmPackage()` throw.

The retry helpers (`withRetry()`, `fetchWithRetry()`) are exported for your own calls. The built-in sources and the AI step do not use them, so nothing is retried automatically. See [Errors](/api/#errors).

Each tool costs one request of up to 2000 output tokens. The library makes no cost, speed or accuracy claims. Use `--dry-run` to see how many tools would be analyzed before spending anything.

## Next steps

- [Discovery Sources](/guide/sources) for where the tools come from
- [Configuration](/guide/configuration) for every environment variable
- [AIAnalyzer API](/api/ai-analyzer)
