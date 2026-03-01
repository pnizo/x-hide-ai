# Chrome Web Store 公開手順

## ファイルの準備

公開用ZIPファイル: `x-hide-ai-v1.0.0.zip`

含まれるファイル:
- manifest.json
- content.js
- styles.css
- popup.html
- popup.js
- icons/icon16.png, icons/icon48.png, icons/icon128.png

## 公開手順

### 1. Chrome Web Store Developer アカウント

1. [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/) にアクセス
2. Googleアカウントでログイン
3. 開発者登録料 $5 (USD) を支払う（一度のみ）

### 2. 拡張機能をアップロード

1. Developer Dashboardで「新しいアイテム」をクリック
2. `x-hide-ai-v1.0.0.zip` をアップロード
3. アップロード後、ストア掲載情報を入力

### 3. ストア掲載情報の入力

#### 基本情報
- **名前**: X Hide AI
- **概要** (132文字以内):
  ```
  XのタイムラインからAI生成コンテンツ（Grok等）を自動検出し、非表示・ぼかし表示にします。
  ```

#### 詳細な説明
```
X Hide AI は、X（旧Twitter）のタイムライン上でAI生成コンテンツを自動的に検出し、非表示またはぼかし表示にするChrome拡張機能です。

【主な機能】
✅ AI生成ラベル付き投稿を自動検出（Created with Grok, Made with AI 等）
✅ 3つの表示モード: 非表示 / ぼかし / 無効
✅ ぼかしモードではクリックで個別に表示可能
✅ スクロールで新しく読み込まれた投稿にも自動対応
✅ 設定はデバイス間で同期

【使い方】
1. 拡張機能をインストール
2. x.com を開くとAI生成コンテンツが自動的にぼかし表示されます
3. 拡張機能アイコンをクリックして表示モードを変更できます

【検出対象】
- Created with Grok
- Made with AI
- AI generated
- AI生成 / Grokで作成 / AIで生成

【プライバシー】
この拡張機能はユーザーデータを一切収集しません。
全ての処理はローカル環境で完結します。
設定値のみchrome.storage.syncに保存されます。

【対応サイト】
- x.com
- twitter.com
```

#### カテゴリ
- **プライマリ**: ソーシャル & コミュニケーション

#### 言語
- 日本語

### 4. スクリーンショット（必須）

**最低1枚必要** (1280x800 または 640x400):
- ぼかし表示されたタイムラインの画面
- ポップアップ設定画面が開いている状態
- 非表示モードとの比較

### 5. プライバシーポリシー

`PRIVACY_POLICY.md` の内容をWeb上でホストしてリンクを登録。

**オプション:**
- GitHub Pages
- Google Sites
- 独自ドメイン

### 6. 権限の説明

- **storage**: ユーザーの表示モード設定を保存するために必要
- **content_scripts (x.com, twitter.com)**: AI生成コンテンツの検出・非表示機能を提供するために必要

### 7. 審査と公開

1. 全ての情報を入力後、「審査に提出」をクリック
2. 審査には通常 1〜3営業日かかります
3. 承認されると自動的に公開されます

## ZIPファイルの作成

```bash
cd x-hide-ai
zip -r x-hide-ai-v1.0.0.zip manifest.json content.js styles.css popup.html popup.js icons/
```

## 更新方法

1. `manifest.json` の `"version"` を更新
2. 新しいZIPファイルを作成
3. Developer Dashboardから「パッケージをアップロード」
4. 変更点を記載して審査に提出
