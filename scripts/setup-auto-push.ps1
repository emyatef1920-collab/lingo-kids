#!/usr/bin/env pwsh
$ErrorActionPreference = "Stop"

$repositoryRoot = (git rev-parse --show-toplevel).Trim()
$hookPath = Join-Path $repositoryRoot ".git/hooks/post-commit"

$hook = @'
#!/usr/bin/sh

branch="$(git symbolic-ref --short -q HEAD)" || exit 0

if [ "$branch" = "main" ]; then
  git push origin "HEAD:refs/heads/main"
fi
'@

Set-Content -LiteralPath $hookPath -Value $hook -Encoding ascii
Write-Output "تم تفعيل الدفع التلقائي بعد كل commit على فرع main."
