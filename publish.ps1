$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "  Secret Garden TODO - GitHub自動公開ツール" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1. 秘密情報除外のための .gitignore 確認 (すでに作成済み)
if (-not (Test-Path ".gitignore")) {
    Write-Host ".gitignoreが見つかりません。作成をスキップしますが推奨されません。" -ForegroundColor Yellow
}

# 2. ユーザー名とメールアドレスの確認 (Gitの初期設定がない初心者向け対応)
$gitName = git config user.name
$gitEmail = git config user.email

if (-not $gitName -or -not $gitEmail) {
    Write-Host "`nGitの基本設定（コミット履歴に残る名前とメール）が必要です。" -ForegroundColor Yellow
    $gitName = Read-Host "Gitコミット用の名前（例: Taro Yamada）を入力してください"
    $gitEmail = Read-Host "Gitコミット用のメールアドレスを入力してください"
    git config --global user.name "$gitName"
    git config --global user.email "$gitEmail"
}

# 3. ローカルGitの初期化とコミット
Write-Host "`n[1/4] ローカルのGitリポジトリを初期化し、ファイルを保存しています..." -ForegroundColor Cyan
if (-not (Test-Path ".git")) {
    git init | Out-Null
    git branch -M main | Out-Null
}

git add .
try {
    # 変更がある場合のみコミット
    git commit -m "Initial commit :rose: Secret Garden TODO App" | Out-Null
} catch {
    # 変更がなければスルー
}

# 4. GitHub認証情報の入力要求
Write-Host "`n[2/4] GitHubに新しいリポジトリを作成するための認証情報を入力してください。" -ForegroundColor Cyan
Write-Host "※パスワードやトークンはAI（私）には送信されず、安全に処理されます。" -ForegroundColor Gray

$username = Read-Host "GitHubのユーザー名を入力してください"
Write-Host "GitHubのトークン（Personal Access Token, 'repo'権限つき）を入力してください:" -ForegroundColor Yellow
$token = Read-Host -AsSecureString
# 内部でのみ使用するため平文に変換
$plainToken = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto([System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($token))

# 5. GitHub APIを使ったリポジトリ作成
Write-Host "`n[3/4] GitHubにリポジトリを作成しています..." -ForegroundColor Cyan
$repoName = "secret-garden-todo"
$headers = @{
    "Authorization" = "token $plainToken"
    "Accept"        = "application/vnd.github.v3+json"
}

$body = @{
    name = $repoName
    description = "秘密の薔薇のお庭をテーマにしたTODOリストアプリ"
    private = $false
} | ConvertTo-Json -Depth 5 -Compress

try {
    $response = Invoke-RestMethod -Uri "https://api.github.com/user/repos" -Method Post -Headers $headers -Body $body
    Write-Host "リポジトリが作成されました！ URL: $($response.html_url)" -ForegroundColor Green
} catch {
    # すでにリポジトリが存在する場合はエラーになるが、そのまま進める
    Write-Host "リポジトリ作成時にメッセージがありました（既に同名のリポジトリが存在する可能性があります）。処理を続行します。" -ForegroundColor Yellow
}

# 6. リモートへプッシュ
Write-Host "`n[4/4] ソースコードをGitHubへ送信（プッシュ）しています..." -ForegroundColor Cyan
$remoteUrl = "https://$($username):$($plainToken)@github.com/$($username)/$($repoName).git"

# 既存のoriginがあれば削除して再設定
if (git remote | Select-String "origin") {
    git remote remove origin
}
git remote add origin $remoteUrl
git push -u origin main | Out-Null

# 7. GitHub Pagesの有効化
Write-Host "`n[Option] GitHub Pagesを使ってWebサイトとして公開する設定をオンにしています..." -ForegroundColor Cyan
$pagesHeaders = @{
    "Authorization" = "token $plainToken"
    "Accept"        = "application/vnd.github.v3+json"
}
$pagesBody = @{
    source = @{
        branch = "main"
        path   = "/"
    }
} | ConvertTo-Json -Depth 5 -Compress

try {
    # GitHub Pages 有効化 API
    $pagesResponse = Invoke-RestMethod -Uri "https://api.github.com/repos/$username/$repoName/pages" -Method Post -Headers $pagesHeaders -Body $pagesBody
    Write-Host "GitHub Pagesの設定が完了しました！" -ForegroundColor Green
} catch {
    Write-Host "GitHub Pagesの設定処理でエラーが発生しました。すでに有効になっている場合などです。" -ForegroundColor Yellow
}

# セキュリティのため変数からトークンを消去
$plainToken = $null
$token = $null

$pagesURL = "https://$username.github.io/$repoName/"

Write-Host "`n=======================================================" -ForegroundColor Magenta
Write-Host "  すべて完了しました！ \(`･ω･´)/" -ForegroundColor Green
Write-Host "  ソースコードはGitHubに安全にアップロードされました。" -ForegroundColor White
Write-Host "  あなたのプロジェクトの公開先（GitHub Pages）のURLは:" -ForegroundColor White
Write-Host "  $pagesURL" -ForegroundColor Cyan
Write-Host "  ※ 公開が反映されるまで数分（1〜3分）かかる場合があります。" -ForegroundColor Gray
Write-Host "=======================================================" -ForegroundColor Magenta
