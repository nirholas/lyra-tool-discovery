import { NextRequest, NextResponse } from 'next/server';

// ============================================
// Real Analysis Implementation
// ============================================

const GITHUB_API = 'https://api.github.com';
const NPM_REGISTRY = 'https://registry.npmjs.org';
const UPSTREAM_TIMEOUT_MS = 10_000;

// GitHub owner and repository names, and npm package names. Checking them keeps
// user input from changing the API path (e.g. "../user" with our token).
const GITHUB_OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const GITHUB_REPO = /^[A-Za-z0-9._-]{1,100}$/;
const NPM_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

/** An upstream answered with a status we should pass on (404, 429, ...). */
class UpstreamError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'UpstreamError';
  }
}

function upstreamFetch(url: string, init: RequestInit = {}): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
}

function upstreamStatusError(response: Response, notFound: string): UpstreamError {
  if (response.status === 404) return new UpstreamError(notFound, 404);
  if (response.status === 403 || response.status === 429) {
    return new UpstreamError('Upstream rate limit reached. Try again in a few minutes.', 429);
  }
  return new UpstreamError(`Upstream request failed (${response.status})`, 502);
}

// Per-IP limit: each analysis makes up to 4 upstream calls on our token.
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; start: number }>();

function rateLimited(request: NextRequest): number | null {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'local';
  const now = Date.now();
  if (hits.size > 10_000) {
    for (const [key, entry] of hits) if (now - entry.start >= RATE_WINDOW_MS) hits.delete(key);
  }
  const entry = hits.get(ip);
  if (!entry || now - entry.start >= RATE_WINDOW_MS) {
    hits.set(ip, { count: 1, start: now });
    return null;
  }
  entry.count++;
  return entry.count > RATE_LIMIT ? Math.ceil((entry.start + RATE_WINDOW_MS - now) / 1000) : null;
}

interface AnalyzeRequest {
  url?: string;
  package?: string;
}

interface AnalysisResult {
  success: boolean;
  source: 'github' | 'npm';
  name: string;
  template: string;
  confidence: number;
  metadata: {
    description?: string;
    stars?: number;
    downloads?: number;
    lastUpdated?: string;
    license?: string;
    author?: string;
    homepage?: string;
  };
  config: Record<string, unknown>;
}

// MCP and crypto-related keywords for detection
const MCP_INDICATORS = ['mcp', 'modelcontextprotocol', '@modelcontextprotocol/sdk'];
const CRYPTO_KEYWORDS = [
  'crypto', 'defi', 'blockchain', 'web3', 'ethereum', 'solana', 'bitcoin',
  'wallet', 'token', 'nft', 'dex', 'swap', 'staking', 'yield', 'bridge'
];

/**
 * Detect the best template based on package/repo analysis
 */
function detectTemplate(data: {
  name: string;
  description?: string;
  readme?: string;
  packageJson?: Record<string, unknown>;
  hasMCP: boolean;
  hasOpenAPI: boolean;
}): { template: string; confidence: number } {
  const searchText = [data.name, data.description || '', data.readme || ''].join(' ').toLowerCase();
  const pkg = data.packageJson || {};
  const deps = {
    ...(pkg.dependencies as Record<string, string> || {}),
    ...(pkg.devDependencies as Record<string, string> || {})
  };

  // Check for MCP SDK dependency
  if (deps['@modelcontextprotocol/sdk'] || data.hasMCP) {
    // Determine HTTP vs stdio based on package analysis
    if (searchText.includes('http') || searchText.includes('streamable') || deps['express'] || deps['fastify']) {
      return { template: 'mcp-http', confidence: 95 };
    }
    return { template: 'mcp-stdio', confidence: 92 };
  }

  // Check for OpenAPI/Swagger
  if (data.hasOpenAPI || searchText.includes('openapi') || searchText.includes('swagger') || deps['swagger-ui-express']) {
    return { template: 'openapi', confidence: 88 };
  }

  // Check for markdown-heavy documentation
  if (searchText.includes('documentation') || searchText.includes('docs') || searchText.includes('markdown')) {
    return { template: 'markdown', confidence: 75 };
  }

  // Check for settings/config
  if (searchText.includes('settings') || searchText.includes('config') || searchText.includes('preferences')) {
    return { template: 'settings', confidence: 70 };
  }

  // Check for standalone tools
  if (pkg.bin || searchText.includes('cli') || searchText.includes('command')) {
    return { template: 'standalone', confidence: 72 };
  }

  // Default fallback
  return { template: 'default', confidence: 60 };
}

/**
 * Analyze a GitHub repository
 */
async function analyzeGitHubRepo(owner: string, repo: string): Promise<AnalysisResult> {
  const headers: HeadersInit = {
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'lyra-dashboard'
  };
  
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  // Fetch repo metadata
  const repoResponse = await upstreamFetch(`${GITHUB_API}/repos/${owner}/${repo}`, { headers });
  if (!repoResponse.ok) {
    throw upstreamStatusError(repoResponse, `Repository not found: ${owner}/${repo}`);
  }
  const repoData = await repoResponse.json();

  // Try to fetch README and package.json in parallel
  const [readmeContent, packageJsonContent] = await Promise.all([
    upstreamFetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/README.md`, { headers })
      .then(r => r.ok ? r.json() : null)
      .then(data => data?.content ? Buffer.from(data.content, 'base64').toString('utf-8') : null)
      .catch(() => null),
    upstreamFetch(`${GITHUB_API}/repos/${owner}/${repo}/contents/package.json`, { headers })
      .then(r => r.ok ? r.json() : null)
      .then(data => data?.content ? JSON.parse(Buffer.from(data.content, 'base64').toString('utf-8')) : null)
      .catch(() => null)
  ]);

  const hasMCP = !!(repoData.topics?.includes('mcp') || 
                 repoData.name.toLowerCase().includes('mcp') ||
                 repoData.description?.toLowerCase().includes('mcp') ||
                 packageJsonContent?.dependencies?.['@modelcontextprotocol/sdk']);

  const hasOpenAPI = !!(readmeContent?.toLowerCase().includes('openapi') ||
                        readmeContent?.toLowerCase().includes('swagger'));

  const { template, confidence } = detectTemplate({
    name: repoData.name,
    description: repoData.description,
    readme: readmeContent || undefined,
    packageJson: packageJsonContent || undefined,
    hasMCP,
    hasOpenAPI
  });

  return {
    success: true,
    source: 'github',
    name: `${owner}/${repo}`,
    template,
    confidence,
    metadata: {
      description: repoData.description,
      stars: repoData.stargazers_count,
      lastUpdated: repoData.pushed_at,
      license: repoData.license?.spdx_id,
      author: repoData.owner?.login,
      homepage: repoData.homepage || undefined
    },
    config: generateConfig(template, repoData.name, packageJsonContent)
  };
}

/**
 * Analyze an npm package
 */
async function analyzeNpmPackage(packageName: string): Promise<AnalysisResult> {
  // Fetch package metadata from npm registry
  const response = await upstreamFetch(`${NPM_REGISTRY}/${packageName.replace('/', '%2F')}`);
  if (!response.ok) {
    throw upstreamStatusError(response, `Package not found: ${packageName}`);
  }
  const data = await response.json();
  
  const latestVersion = data['dist-tags']?.latest;
  const versionData = data.versions?.[latestVersion] || {};
  const readme = data.readme || '';

  const hasMCP = packageName.toLowerCase().includes('mcp') ||
                 data.description?.toLowerCase().includes('mcp') ||
                 versionData.dependencies?.['@modelcontextprotocol/sdk'];

  const hasOpenAPI = readme.toLowerCase().includes('openapi') ||
                     readme.toLowerCase().includes('swagger');

  const { template, confidence } = detectTemplate({
    name: packageName,
    description: data.description,
    readme,
    packageJson: versionData,
    hasMCP,
    hasOpenAPI
  });

  // Fetch download count from npm API
  let downloads: number | undefined;
  try {
    const downloadsResponse = await upstreamFetch(`https://api.npmjs.org/downloads/point/last-month/${packageName}`);
    if (downloadsResponse.ok) {
      const downloadsData = await downloadsResponse.json();
      downloads = downloadsData.downloads;
    }
  } catch {
    // Ignore download count errors
  }

  return {
    success: true,
    source: 'npm',
    name: packageName,
    template,
    confidence,
    metadata: {
      description: data.description,
      downloads,
      lastUpdated: data.time?.modified,
      license: versionData.license,
      author: typeof data.author === 'string' ? data.author : data.author?.name,
      homepage: data.homepage
    },
    config: generateConfig(template, packageName, versionData)
  };
}

/**
 * Generate plugin configuration based on template
 */
function generateConfig(template: string, name: string, packageJson?: Record<string, unknown>): Record<string, unknown> {
  const baseName = name.split('/').pop() || name;
  const version = (packageJson?.version as string) || '1.0.0';

  const baseConfig = {
    name: baseName,
    version,
    template
  };

  switch (template) {
    case 'mcp-http':
      return {
        ...baseConfig,
        transport: 'http',
        url: `https://api.${baseName}.com/mcp`,
        headers: {}
      };
    case 'mcp-stdio':
      return {
        ...baseConfig,
        transport: 'stdio',
        command: 'npx',
        args: [name]
      };
    case 'openapi':
      return {
        ...baseConfig,
        spec: './openapi.yaml',
        baseUrl: `https://api.${baseName}.com`
      };
    case 'standalone':
      return {
        ...baseConfig,
        command: (packageJson?.bin as Record<string, string>)?.[baseName] || 'node',
        args: ['./index.js']
      };
    default:
      return baseConfig;
  }
}

export async function POST(request: NextRequest) {
  const retryAfter = rateLimited(request);
  if (retryAfter !== null) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${retryAfter} seconds.` },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
  }

  let body: AnalyzeRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be JSON' }, { status: 400 });
  }

  const url = typeof body?.url === 'string' ? body.url.trim() : '';
  const pkg = typeof body?.package === 'string' ? body.package.trim().toLowerCase() : '';

  if (!url && !pkg) {
    return NextResponse.json(
      { error: 'Either "url" (GitHub repository) or "package" (npm package) is required' },
      { status: 400 }
    );
  }

  try {
    let result: AnalysisResult;

    if (url) {
      const match = url.match(/^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/?#]+)\/([^/?#]+)/i);
      const owner = match?.[1];
      const repo = match?.[2]?.replace(/\.git$/i, '');
      if (!owner || !repo || !GITHUB_OWNER.test(owner) || !GITHUB_REPO.test(repo) || repo === '.' || repo === '..') {
        return NextResponse.json(
          { error: 'Invalid GitHub URL. Expected format: https://github.com/owner/repo' },
          { status: 400 }
        );
      }
      result = await analyzeGitHubRepo(owner, repo);
    } else {
      if (pkg.length > 214 || !NPM_NAME.test(pkg)) {
        return NextResponse.json({ error: 'Invalid npm package name' }, { status: 400 });
      }
      result = await analyzeNpmPackage(pkg);
    }

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof UpstreamError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
      return NextResponse.json({ error: 'The upstream service took too long to answer' }, { status: 504 });
    }
    console.error('Analysis failed:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST to analyze a repository or package',
    endpoints: {
      analyze: {
        method: 'POST',
        body: {
          url: 'GitHub repository URL (e.g., https://github.com/owner/repo)',
          package: 'npm package name (e.g., @scope/package)',
        },
      },
    },
  });
}
