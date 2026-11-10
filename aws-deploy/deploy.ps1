<#
.SYNOPSIS
  Build the site and upload it to S3, then invalidate the CloudFront cache.

.DESCRIPTION
  Use this for updates AFTER you have created the S3 bucket and the
  CloudFront distribution yourself. Requires the AWS CLI with credentials
  that can write to the bucket and create CloudFront invalidations.

.EXAMPLE
  .\aws-deploy\deploy.ps1 -BucketName my-flashcards-bucket -DistributionId E1234567890ABC
#>
param(
  [Parameter(Mandatory = $true)][string]$BucketName,
  [Parameter(Mandatory = $true)][string]$DistributionId,
  [string]$Profile = ''
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root 'dist'

# Optional --profile argument passed to every aws call.
$profileArgs = @()
if ($Profile -ne '') { $profileArgs = @('--profile', $Profile) }

function Invoke-Step([string]$label, [scriptblock]$action) {
  Write-Host "==> $label" -ForegroundColor Cyan
  & $action
  if ($LASTEXITCODE -ne 0) { throw "Step failed: $label (exit code $LASTEXITCODE)" }
}

Push-Location $root
try {
  Invoke-Step 'Run tests' { npm run test }
  Invoke-Step 'Build (dist/)' { npm run build }

  # Hashed files in assets/ never change content, so cache them for a year.
  Invoke-Step 'Upload assets (long cache)' {
    aws s3 sync $dist "s3://$BucketName" --delete `
      --exclude 'index.html' `
      --cache-control 'public,max-age=31536000,immutable' @profileArgs
  }

  # index.html must always be revalidated so users get the newest build.
  Invoke-Step 'Upload index.html (no cache)' {
    aws s3 cp (Join-Path $dist 'index.html') "s3://$BucketName/index.html" `
      --cache-control 'no-cache' --content-type 'text/html; charset=utf-8' @profileArgs
  }

  Invoke-Step 'Invalidate CloudFront cache' {
    aws cloudfront create-invalidation --distribution-id $DistributionId `
      --paths '/*' @profileArgs
  }

  Write-Host 'Deploy finished.' -ForegroundColor Green
}
finally {
  Pop-Location
}
