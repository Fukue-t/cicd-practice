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
- Node.jsプロジェクトの作成（npm init、package.json）
- Vitestでテストを書いて実行（describe / it / expect）
- 間違えたRevertを、Revertし直して元に戻す
- 初めてのGitHub Actionsワークフロー（hello.yml）
- actions/checkout でrunnerにリポジトリを取ってくる
- わざとCIを失敗させてログを読む（exit 1、YAMLの字下げミス）→コマンドの失敗はstepのログ、書き方の失敗は実行結果の画面に出る
- 3つのトリガーを持つワークフロー（triggers.yml）を作成し、push / pull_request / workflow_dispatch で動かし分けた
- Helloを手動実行（workflow_dispatch）だけで動くように変更

### つまずいたこと（2026-12-26）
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