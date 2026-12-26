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

### つまずいたこと（2026-12-26）
#### PRを間違えてRevertし、mainからpackage.jsonが消えた
- 起きたこと：マージ済みのPR #8 を誤ってRevertし（PR #9）、mainからpackage.jsonが消えた
- 対応：PR #9 をさらにRevertして（PR #10）元に戻した
- 学び：Revertは履歴を消さず「逆の変更」を足すだけなので、pushした後でも安全に戻せる

#### テストで「multiply is not defined」
- 原因：src/math.js に関数を足したが、テストファイルの import に足し忘れた
- 対応：import { add, subtract, multiply } に追加
- 学び：関数を作ったら、使う側の import も必ず更新する