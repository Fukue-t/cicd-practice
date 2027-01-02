# cicd-practice

![CI](https://github.com/Fukue-t/cicd-practice/actions/workflows/ci.yml/badge.svg)

# cicd-practice

PR を出すとテストとセキュリティスキャンが自動で走り、main にマージすると AWS（ECS Fargate）へ自動でデプロイされる、CI/CD の練習用リポジトリです。

## 構成図
```mermaid
flowchart LR
  dev[開発者] -->|PR| gh[GitHub]
  gh -->|PR| ci[CI: lint / test / build]
  gh -->|PR| scan[CodeQL / Trivy]
  gh -->|PR| plan[terraform plan]
  gh -->|main にマージ| build[build → ECR]
  build --> stg[staging へデプロイ]
  stg -->|承認| prd[production へデプロイ]
  gh -. OIDC .-> iam[IAM ロール]
  subgraph AWS
    iam
    ecr[ECR]
    alb[ALB] --> ecs[ECS Fargate]
  end
  build --> ecr
  prd --> alb
```

## パイプラインの流れ

| タイミング | 動くもの |
|---|---|
| PR を出したとき | ESLint・Vitest（Node.js 24 / 26）、Docker ビルド、CodeQL、Trivy、terraform plan（PR にコメント） |
| main にマージしたとき | イメージを ECR に push → staging にデプロイ → 承認 → production にデプロイ（Blue/Green、スモークテスト付き） |
| 毎週月曜 | CodeQL・Trivy の定期スキャン、Dependabot の更新 PR |

## 使った技術

- アプリ：Node.js、Express、Vitest、Supertest、ESLint
- CI/CD：GitHub Actions、GitHub Environments（承認）、Dependabot
- コンテナ：Docker、Amazon ECR、Amazon ECS（Fargate）、ALB
- IaC：Terraform（state は S3、ロックは S3 のロックファイル）
- セキュリティ：OIDC、CodeQL、Trivy

## 工夫した点
- **アクセスキーを使わずOIDCで接続**：アクセスキーには期限がなく、漏れた場合に長期間悪用されるおそれがあります。OIDCであればGitHubからAWSに身元を証明し、その都度1時間ほどで切れる一時的な認証情報を受け取るため、長く使える鍵をどこにも置かずに済みます。さらにIAMロールの条件で、mainブランチや特定のEnvironmentからしか使えないように絞りました。
- **IAMロールを用途ごとに分け、最小権限に設定**：1つのロールに全部の権限を持たせると、悪用されたときの被害が大きくなります。そこで、使う場面ごとにロールを分け、それぞれ必要な権限と、使える条件だけを持たせました。一例として、PRのplan用ロールは読み取りだけ、ECSのデプロイ用ロールはmainブランチとstaging・productionのEnvironmentからのみに制限しています。
- **staging → 承認 → production**：最初から本番環境に反映すると、問題があった際に利用者へ直接影響が出ます。そのため、まずstaging（検証環境）で動作を確かめ、手動で承認してから本番に進むようにしました。
今回は個人開発のため環境を2つにしていますが、実際の開発では、開発環境を加えた3つ以上に分けたり、規模によっては結合テスト用などの環境を加えたりするのが一般的だと認識しています。また、本番では環境ごとにAWSアカウントを分けるのが望ましいと考えています。

- **Blue/Green デプロイ**：ローリング更新と比べて、すぐに戻せる点を重視しました。Blue/Greenでは新しい版を別のターゲットグループで起動し、ALBで一気に切り替えます。また、切り替え後もbake timeの間は古い版を残しておくため、問題があればすぐに元に戻せます。実際にロールバックして、元の版に戻ることを確認しました。


## GitHub Actions を選んだ理由
開発の流れ（Issue → ブランチ → PR → レビュー → マージ）がすべて GitHub の上にあるため、CI/CDも同じ場所に置くのがいちばん分かりやすいと考えました。
PRを出すだけでテスト・セキュリティスキャン・terraform planの結果がそろうので、レビューする人が画面を行き来せずに判断できます。
一方で、AWS の中だけで完結させたい場合や、VPC 内の資源に直接アクセスしたい場合は、CodePipeline / CodeBuild の方が向いていると考えています。

## つまずいた点と解決
#### Deploy siteが「Not authorized to perform sts:AssumeRoleWithWebIdentity」で失敗した
- 起きたこと：mainへのマージでDeploy siteが動いたが、AWSにログインするステップで12回リトライして失敗した。Secretの入れ直しでは直らなかった
- 原因：2026年7月15日以降に作られたリポジトリは、OIDCのsubに所有者IDとリポジトリIDが入る（repo:持ち主@ID/リポジトリ@ID:…）。信頼ポリシーは古い形（repo:Fukue-t/cicd-practice:…）のままだった
- 対応：aws iam get-roleで信頼ポリシーを確認し、curlでGitHub APIから2つのIDを調べた。variables.tfのgithub_repoを新しい形にして、PR→マージ→applyした
- 学び：エラーの意味から、AWS側の条件を順に確かめる。仕様は変わることがあるので、動かないときは最新の情報を調べる。

#### S3バケット名に大文字を入れてapplyが途中で失敗した
- 起きたこと：bootstrapのterraform applyで、予算アラートは作られたのに、state用S3だけ作成エラーになった
- 原因：S3のバケット名は小文字・数字・ハイフンしか使えないのに、ランダムな8文字に大文字が混ざっていた
- 対応：名前を小文字に直して、もう一度applyした。作成済みの予算はstateに記録されていたので、足りないS3だけが追加された
- 学び：applyは途中で失敗しても、できた分はstateに残る。直して再実行すれば続きから作られる

#### DeployのbuildがAssumeRoleで失敗した
- 起きたこと：app-infraを作り直している途中でDeploy to ECSをRun workflowしており、buildが`Not authorized to perform sts:AssumeRoleWithWebIdentity`で失敗した
- 原因：terraform applyが終わる前に動かしたため、デプロイ用のIAMロールがまだ作成されていなかった
- 対応：applyの完了（`Apply complete!`が出る）を待ってから、Re-run all jobsした
- 学び：applyが完了してから、Terraformで作成したものを利用という順番を徹底する。エラーの中身だけでなく、今AWSに何が作成されているのかも確認する。


## 動かし方
### 必要なもの
- AWSアカウント（IAM Identity Center でログインできること）
- AWS CLI v2、Terraform 1.x、Docker、Node.js 24
- このリポジトリをforkしたもの

### 1. AWS にログインする
```bash
aws configure sso          # プロファイル名は任意（例：learning）
export AWS_PROFILE=learning
```

### 2. Terraform で AWS を作る（この順番で）
| 順番 | フォルダ | 作るもの |
|---|---|---|
| 1 | `bootstrap/` | state を置く S3、予算アラート |
| 2 | `infra/` | GitHub OIDC プロバイダー、plan 用ロール、サイト用 S3 |
| 3 | `app-infra/` | ECR、ALB、ECS（staging / production）、デプロイ用ロール |

**bootstrap**
```bash
cd bootstrap
cp terraform.tfvars.example terraform.tfvars   # バケット名と通知先メールを書き換える
terraform init
terraform apply
```
`terraform.tfvars` には自分の情報が入るため、Gitには入れません（`.gitignore` に設定済）。

**infra・app-infra**

`infra/` と `app-infra/` の `versions.tf` にある `backend "s3"` の `bucket` を、bootstrapで作ったバケット名に変えてから実行します。
```bash
cd ../infra
terraform init
terraform apply

cd ../app-infra
terraform init
terraform apply
```

### 3. GitHub を設定する
| 種類 | 登録するもの |
|---|---|
| Secrets | `terraform output` で出たロールの ARN（`AWS_ECS_DEPLOY_ROLE_ARN` など） |
| Variables | `ECR_REPOSITORY`、`SITE_BUCKET` など |
| Environments | `staging` と `production` を作り、productionに承認者を設定する。それぞれに `APP_URL`（ALBのURL）を登録する |

### 4. デプロイする
main にマージすると、イメージをECRにpush → stagingにデプロイ → 承認 → production にデプロイ、の順に自動で進みます。

### 片付け（費用を止める）
ECS と ALB は、動かしている間ずっと費用がかかります。使い終わったら `app-infra/` を消します。
```bash
cd app-infra
terraform destroy
```
`infra/` と `bootstrap/` はほとんど費用がかからないため、学習を続ける間は残しています。すべて消すときは、作ったときと逆の順番（app-infra → infra → bootstrap）で destroy します。