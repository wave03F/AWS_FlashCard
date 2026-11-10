<#
.SYNOPSIS
  Adds the leaderboard Lambda Function URL as a CloudFront origin and routes /api/* to it.

.DESCRIPTION
  Reads ORIGIN_SECRET from the Lambda configuration and sends it to the origin as the
  x-origin-verify header, so only CloudFront can call the Function URL.
  Safe to re-run: the origin and behavior are replaced if they already exist.

.EXAMPLE
  .\aws-deploy\setup-api-route.ps1 -DistributionId EXEOX0NHN5O61
#>
param(
  [Parameter(Mandatory = $true)][string]$DistributionId,
  [string]$FunctionName = 'flashcard-leaderboard',
  [string]$Region = 'ap-southeast-1'
)

$ErrorActionPreference = 'Stop'
$originId = 'leaderboard-lambda-url'
# AWS managed policies
$cachingDisabled = '4135ea2d-6df8-44a3-9df3-4b5a84be39ad'
$allViewerExceptHost = 'b689b0a8-53d0-40ab-baf2-68738e2966ac'

$fnUrl = aws lambda get-function-url-config --function-name $FunctionName --region $Region --query FunctionUrl --output text
if ($LASTEXITCODE -ne 0) { throw 'Could not read the Function URL' }
$fnHost = ([Uri]$fnUrl).Host

$secret = aws lambda get-function-configuration --function-name $FunctionName --region $Region `
  --query 'Environment.Variables.ORIGIN_SECRET' --output text
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($secret) -or $secret -eq 'None') {
  throw 'ORIGIN_SECRET is not set on the Lambda function'
}

$raw = aws cloudfront get-distribution-config --id $DistributionId | Out-String
if ($LASTEXITCODE -ne 0) { throw 'Could not read the distribution config' }
$doc = $raw | ConvertFrom-Json
$etag = $doc.ETag
$cfg = $doc.DistributionConfig

# Origin: Lambda Function URL (HTTPS only) with the shared secret header.
$origin = [pscustomobject]@{
  Id                 = $originId
  DomainName         = $fnHost
  OriginPath         = ''
  CustomHeaders      = @{ Quantity = 1; Items = @(@{ HeaderName = 'x-origin-verify'; HeaderValue = $secret }) }
  CustomOriginConfig = @{
    HTTPPort = 80; HTTPSPort = 443; OriginProtocolPolicy = 'https-only'
    OriginSslProtocols = @{ Quantity = 1; Items = @('TLSv1.2') }
    OriginReadTimeout = 30; OriginKeepaliveTimeout = 5
  }
  ConnectionAttempts = 3
  ConnectionTimeout  = 10
  OriginShield       = @{ Enabled = $false }
  OriginAccessControlId = ''
}
$origins = @($cfg.Origins.Items | Where-Object { $_.Id -ne $originId }) + $origin
$cfg.Origins = [pscustomobject]@{ Quantity = $origins.Count; Items = $origins }

# Behavior: /api/* -> Lambda, no caching, forward everything except Host.
$behavior = [pscustomobject]@{
  PathPattern          = '/api/*'
  TargetOriginId       = $originId
  ViewerProtocolPolicy = 'https-only'
  AllowedMethods       = @{
    Quantity = 7; Items = @('GET', 'HEAD', 'OPTIONS', 'PUT', 'POST', 'PATCH', 'DELETE')
    CachedMethods = @{ Quantity = 2; Items = @('GET', 'HEAD') }
  }
  Compress                  = $true
  SmoothStreaming           = $false
  CachePolicyId             = $cachingDisabled
  OriginRequestPolicyId     = $allViewerExceptHost
  LambdaFunctionAssociations = @{ Quantity = 0 }
  FunctionAssociations      = @{ Quantity = 0 }
  FieldLevelEncryptionId    = ''
  TrustedSigners            = @{ Enabled = $false; Quantity = 0 }
  TrustedKeyGroups          = @{ Enabled = $false; Quantity = 0 }
}
$existing = @()
if ($cfg.CacheBehaviors.Quantity -gt 0) { $existing = @($cfg.CacheBehaviors.Items | Where-Object { $_.PathPattern -ne '/api/*' }) }
$behaviors = @($behavior) + $existing
$cfg.CacheBehaviors = [pscustomobject]@{ Quantity = $behaviors.Count; Items = $behaviors }

$tmp = Join-Path $env:TEMP "cf-config-$DistributionId.json"
try {
  [IO.File]::WriteAllText($tmp, ($cfg | ConvertTo-Json -Depth 20), [Text.UTF8Encoding]::new($false))
  aws cloudfront update-distribution --id $DistributionId --if-match $etag `
    --distribution-config "file://$tmp" --query 'Distribution.Status' --output text
  if ($LASTEXITCODE -ne 0) { throw 'update-distribution failed' }
  Write-Host "Routed /api/* to $fnHost. Propagation takes a few minutes." -ForegroundColor Green
}
finally {
  Remove-Item $tmp -ErrorAction SilentlyContinue
}
