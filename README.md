# TikTok売上管理アプリ (Electron版)

モダンで美しいUIを持つTikTok配信の売上データ管理アプリケーションです。

## ✨ 特徴

- 🎨 **モダンなUI** - Tailwind CSSによる洗練されたデザイン
- 🌈 **グラデーションとアニメーション** - スムーズなトランジションと視覚効果
- 📊 **Google Sheets連携** - データを自動同期
- 💻 **クロスプラットフォーム** - Windows / macOS 両対応
- ⚡ **高速** - Electronによるネイティブアプリのパフォーマンス

## 📸 スクリーンショット

- グラデーションボタン
- カード型デザイン
- ホバーアニメーション
- ダークモード対応（予定）

## 🚀 セットアップ

### 必要な環境

- Node.js 16以上
- npm または yarn

### インストール

```bash
# プロジェクトディレクトリに移動
cd tiktok_sales_manager_electron

# 依存関係をインストール
npm install
```

### Google Sheets API設定

1. [Google Cloud Console](https://console.cloud.google.com/)でプロジェクト作成
2. Google Sheets APIを有効化
3. サービスアカウントを作成
4. 認証キー（JSON）をダウンロードし、`credentials.json`として保存
5. Google Sheetsにサービスアカウントのメールアドレスを共有（編集権限）

## 🎮 使い方

### 開発モードで起動

```bash
npm start
```

### アプリのビルド

**macOS用:**
```bash
npm run build:mac
```

**Windows用:**
```bash
npm run build:win
```

ビルド後、`dist/`フォルダにアプリが生成されます。

## 📁 ファイル構成

```
tiktok_sales_manager_electron/
├── package.json          # プロジェクト設定
├── main.js               # Electronメインプロセス
├── preload.js            # セキュリティブリッジ
├── src/
│   ├── index.html        # メインHTML
│   ├── styles.css        # カスタムCSS
│   └── renderer.js       # フロントエンドロジック
└── credentials.json      # Google API認証（要作成）
```

## 🎨 UIデザインのハイライト

### カラーパレット
- **プライマリ**: Blue-Purple グラデーション
- **成功**: Green-Emerald グラデーション
- **警告**: Red グラデーション
- **背景**: Slate-Blue グラデーション

### アニメーション
- フェードイン/アウト
- スライドダウン/アップ
- ホバー拡大
- クリック波紋効果

### コンポーネント
- 角丸ボタン
- グラデーション背景
- カード型レイアウト
- モーダルダイアログ
- 交互行カラー

## 💡 技術スタック

- **Electron** - デスクトップアプリフレームワーク
- **Tailwind CSS** - ユーティリティファーストCSS
- **Google APIs** - Sheets API連携
- **Vanilla JavaScript** - フレームワークレス

## 🐛 トラブルシューティング

### credentials.jsonが見つからない
- ファイルがプロジェクトのルートディレクトリにあるか確認
- ファイル名が正確に`credentials.json`であるか確認

### Node.jsのバージョンエラー
```bash
node --version  # 16以上であることを確認
```

### macOSで起動しない
```bash
# 権限の問題の場合
chmod +x node_modules/.bin/electron
```

## 📝 ライセンス

MIT License

## 🤝 貢献

プルリクエストを歓迎します！

---

**作成日:** 2025年10月7日
**バージョン:** 1.0.0
