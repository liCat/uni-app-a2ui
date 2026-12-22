# Security Policy

## Supported versions

The latest published minor version receives security fixes. The current preview line is `0.1.x`.

## Reporting a vulnerability

Please do **not** open a public issue for security vulnerabilities or publish exploit details.

- Use GitHub's private vulnerability reporting / Security Advisories for `liCat/uni-app-a2ui`, or contact the maintainer privately through GitHub.
- Include the affected version, platform (H5 / WeChat / Alipay / App-Vue / core), reproduction steps and impact.

Please never include npm tokens, AppIDs, private keys or user data in issues, pull requests or logs.

## Security notes for hosts

- A2UI messages are treated as untrusted input. The renderer avoids `eval` / `new Function`, sanitizes Markdown output, rejects prototype-polluting pointer keys and limits expression/template depth.
- `openUrl` should only be enabled with a host allowlist and only from real user gestures.
- Native media components need host-configured HTTPS domains and platform permissions.
- npm publishing is designed to use Trusted Publishing (OIDC) with `--provenance`; do not store long-lived npm tokens in the repository or CI variables.
- If a token is ever exposed in logs, chat or a commit, revoke it in npmjs.com → Access Tokens immediately and publish a new token only through a secure local/CI channel.
