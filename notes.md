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