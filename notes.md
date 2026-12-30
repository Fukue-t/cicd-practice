# 本日学んだこと
## 2026/12/12
- GitとGitHubの初期設定
- GitとGitHubの仕組み
- リポジトリの作成
- add → commit → pushの基本操作

## 2026/12/13
- Issueを立てる
- ブランチ作業
- Pull Requestの作成
- レビューしてmainにマージ

## 2026/12/21
- コンフリクトの解消

## 2026/12/26
- Node.jsプロジェクトの作成
- Vitestでテストを書いて実行（describe / it / expect）
- 誤ったRevertを、Revertし直して元に戻す
- 初のGitHub Actionsワークフローを作成
- actions/checkoutでリポジトリのファイルを取得
- 意図的にCIを失敗させてログを読む（exit 1、YAMLの字下げミス）→コマンドの失敗はstepのログ、書き方の失敗は実行結果の画面に出る
- 3つのトリガーを持つワークフロー（triggers.yml）を作成し、push / pull_request / workflow_dispatch で動作確認
- Helloのトリガーを手動実行（workflow_dispatch）のみに変更

### つまずいたこと
#### PRを間違えてRevertし、mainからpackage.jsonが消えた
- 起きたこと：マージ済みのPR #8 を誤ってRevertし（PR #9）、mainからpackage.jsonが消えた
- 対応：PR #9 をさらにRevertして（PR #10）元に戻した
- 学び：Revertは履歴を消さず「逆の変更」を足すだけなので、pushした後でも安全に戻せる

#### テストで「multiply is not defined」
- 原因：src/math.js に関数を足したが、テストファイルの import に足し忘れた
- 対応：import { add, subtract, multiply } に追加
- 学び：関数を作ったら、使う側の import も必ず更新する

#### Helloのトリガー変更でミスし、Revertした
- 起きたこと：hello.yml を変更したPR #25 をマージしたら、Hello が赤 × になった
- 対応：#25 を Revert（#26）して元に戻し、新しいブランチ（fix/hello-trigger）で直し直してマージ（#28）
- 学び：マージ後のミスは、Revertより「新しいブランチで直してPR」のほうが履歴がすっきりする

#### ブランチが消せない（not fully merged）
- 原因：変更が手元の main に入っていない（pull していない／Revertで取り消した）
- 対応：git pull してから消す。中身が不要と確認できたときだけ -D で強制削除
- 学び：-d が断るのは、作業を失わないための安全装置

## 2026/12/27
- PRごとにテストを実行するCIを追加
- 意図的にテストを落としてログを確認
- ESLintを導入し、lintを別のjobとして追加
- マトリックスで複数のNode.jsバージョンを同時に実行
- setup-node のnpmキャッシュで実行時間を短縮
- ルールセットでブランチ保護を設定→テストが成功したPRのみマージ可能
- READMEにCIバッジを追加

### つまずいたこと
#### 1回しか push していないのに Cache hit が出た
- 起きたこと：初回のはずの実行で、lint のログに Cache hit が出た
- 原因：同じ実行の test (26) が先にキャッシュを保存し、少し遅れて動いた lint がそれを使った（キャッシュのキーは package-lock.json だけから作られ、job どうしで共有される）
- 学び：test (24) の「Failed to save … another job may be creating this cache」は、別の job に保存を譲っただけで失敗ではない

## 2026/12/28
- package.jsonとlockに差異を発生させ、npm ciのエラーを確認
- lint → test → buildをneedsでつなぎ、lintが失敗したとき以降がスキップされることを確認
- カバレッジレポートとビルド結果をArtifactに保存
- SecretsとVariablesを仮登録し、ログでSecretが伏せ字（***）になるのを確認
- すべてのワークフローに permissionsを記載し、GitHubに対しての権限を制限
- Dependabotを設定
- タグをつけた際にReleaseを自動作成するように設定
- Expressで /health と/hello を返すAPIを作り、Supertestのテストを追加
- Dockerfileを作成し、手元でイメージのビルドとコンテナ起動を確認
- CIでDockerイメージをビルドし、GitHub Container Registry（GHCR）に pushされることを確認

### つまずいたこと
#### release.ymlが未保存(空)のままになっており、Releaseが失敗し続けた
- 起きたこと：ActionsのRelease失敗が発生
- 原因：release.yml を空のまま commit・push していた。中身のないワークフローは書き方のエラーとして、push のたびに失敗になる
- 対応：fix/Release で中身を書いてマージし、`git push origin --delete v1.0.0` と `git tag -d v1.0.0` でタグを消して、最新の main に付け直した
- 学び：タグは commit に貼られる名札なので、ワークフローを直したらタグも付け直す必要がある。現場では消さずに v1.0.1 のように次の番号を出すのが基本

#### コンテナが Ctrl + C で止まらなかった
- 起きたこと：`docker run` で起動したコンテナが、Ctrl + C を押しても止まらなかった
- 原因：コンテナの中で最初に動くプログラム（PID 1）の Node.js は、止まる処理を書いていないと「止まって」の合図を無視する
- 対応：別の Git Bash で `docker ps` で ID を確かめ、`docker stop ID` で止めた
- 学び：`docker run --init` を付けると Ctrl + C で止まる。現場では合図を受けて片付けてから止まる処理（グレースフルシャットダウン）を書くこともある。

## 2026/12/30
- GHCRのイメージタグ(SHA・latest)を確認
- GHCRからイメージを取得し、手元で動作確認
- DependabotにDockerの更新を追加
- TerraformとAWS CLIを導入し、SSOログイン設定
- bootstrapでstate用のS3と予算アラートを作成
- OIDCプロバイダーとIAMロールをTerraformで作成
- mainマージでS3に静的サイトを自動アップロードするワークフローを作成
- infra変更時のPRで、terraform planを自動実行し、結果をコメントするワークフローを作成

### つまずいたこと
#### S3バケット名に大文字を入れてapplyが途中で失敗した
- 起きたこと：bootstrapのterraform applyで、予算アラートは作られたのに、state用S3だけ作成エラーになった
- 原因：S3のバケット名は小文字・数字・ハイフンしか使えないのに、ランダムな8文字に大文字が混ざっていた
- 対応：名前を小文字に直して、もう一度applyした。作成済みの予算はstateに記録されていたので、足りないS3だけが追加された
- 学び：applyは途中で失敗しても、できた分はstateに残る。直して再実行すれば続きから作られる

#### Deploy siteが「Not authorized to perform sts:AssumeRoleWithWebIdentity」で失敗した
- 起きたこと：mainへのマージでDeploy siteが動いたが、AWSにログインするステップで12回リトライして失敗した。Secretの入れ直しでは直らなかった
- 原因：2026年7月15日以降に作られたリポジトリは、OIDCのsubに所有者IDとリポジトリIDが入る（repo:持ち主@ID/リポジトリ@ID:…）。信頼ポリシーは古い形（repo:Fukue-t/cicd-practice:…）のままだった
- 対応：aws iam get-roleで信頼ポリシーを確認し、curlでGitHub APIから2つのIDを調べた。variables.tfのgithub_repoを新しい形にして、PR→マージ→applyした
- 学び：エラーの意味から、AWS側の条件を順に確かめる。仕様は変わることがあるので、動かないときは最新の情報を調べる。

#### terraform-plan の「書き方をチェックする」で s3.tf が落ちた
- 起きたこと：PRのTerraform planが、terraform fmt -checkのステップで「s3.tf」「exit code 3」と出て失敗した
- 原因：tagsを追加したときに、= の位置などの書き方がそろっていなかった
- 対応：手元でterraform fmtを実行して自動で直し、commit・pushした
- 学び：push前にterraform fmtをかける習慣をつける。