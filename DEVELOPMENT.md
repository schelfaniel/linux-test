# 開発ガイド

このドキュメントは、プロジェクトの開発環境をセットアップし、アプリケーションを実行するための手順を提供します。

## 前提条件

- **Python 3.9+**
- **Node.js 16+** と **npm 8+**
- **git**

## クイックスタート

### 1. バックエンド (Flask) のセットアップ

```bash
# バックエンドディレクトリに移動
cd backend

# 仮想環境を作成
python -m venv venv

# 仮想環境を有効化
# Linux/macOS:
source venv/bin/activate

# Windows:
venv\Scripts\activate

# 依存パッケージをインストール
pip install -r requirements.txt

# 開発サーバーを起動
python app.py
```

✅ バックエンドが `http://localhost:5000` で実行開始します

### 2. フロントエンド (TypeScript + Vite) のセットアップ

別のターミナルで：

```bash
# フロントエンドディレクトリに移動
cd frontend

# 依存パッケージをインストール
npm install

# 開発サーバーを起動
npm run dev
```

✅ フロントエンドが `http://localhost:3000` で実行開始します

## 開発サーバーへのアクセス

- **フロントエンド**: http://localhost:3000
- **バックエンド API**: http://localhost:5000
- **API ドキュメント**: http://localhost:5000/api/health (ヘルスチェック)

## テストデータの挿入

現在、DBは初期化時に空の状態です。テストデータを挿入するには：

```bash
cd backend

# Python インタラクティブシェルを起動
python

# 以下を実行
from app import create_app, db
from models import User, Category

app = create_app()
with app.app_context():
    # テストユーザーを作成
    user = User(username='testuser', email='test@example.com', is_admin=False)
    user.set_password('password123')
    admin = User(username='admin', email='admin@example.com', is_admin=True)
    admin.set_password('adminpass')
    
    # テストカテゴリを作成
    cat1 = Category(name='プログラミング', description='プログラミング関連の動画')
    cat2 = Category(name='デザイン', description='デザイン関連の動画')
    
    # DBに保存
    db.session.add_all([user, admin, cat1, cat2])
    db.session.commit()
    
    print('テストデータが挿入されました')
```

## よく使うコマンド

### バックエンド

```bash
# 仮想環境の有効化
cd backend
source venv/bin/activate  # or: venv\Scripts\activate

# 依存パッケージをインストール
pip install -r requirements.txt

# コードのフォーマット（Black）
pip install black
black .

# リントチェック（Pylint）
pip install pylint
pylint routes/ models/

# テスト実行
pip install pytest
pytest tests/

# 開発サーバー起動
python app.py
```

### フロントエンド

```bash
# 依存パッケージをインストール
npm install

# 開発サーバー起動
npm run dev

# ビルド
npm run build

# ビルド結果をプレビュー
npm run preview

# コードのフォーマット（Prettier）
npm run format

# リントチェック（ESLint）
npm run lint
```

## プロジェクト構造の説明

### バックエンド (`backend/`)

- **app.py**: Flask アプリケーションの作成と設定
- **config.py**: 環境別の設定（開発/テスト/本番）
- **db.py**: SQLAlchemy の初期化
- **models/**: SQLAlchemy のモデル定義
  - `user.py`: ユーザーモデル
  - `video.py`: 動画モデル
  - `category.py`: カテゴリモデル
  - `video_category.py`: N:M関連付け
  - `video_view.py`: 視聴ログモデル
- **routes/**: Flask ブループリント（エンドポイント実装）
  - `auth.py`: 認証関連エンドポイント
  - `videos.py`: 動画管理エンドポイント
  - `categories.py`: カテゴリ管理エンドポイント
  - `analytics.py`: 分析エンドポイント
- **instance/**: SQLite データベースファイルの保存場所

### フロントエンド (`frontend/`)

- **src/api/**: API通信モジュール
  - `client.ts`: axios インスタンス（インターセプター設定）
  - `auth.ts`: 認証API関数
  - `videos.ts`: 動画・カテゴリAPI関数
  - `analytics.ts`: 分析API関数
  - `index.ts`: API モジュールのエクスポート
- **src/main.ts**: アプリケーションエントリーポイント
- **src/style.css**: グローバルスタイル
- **index.html**: HTML テンプレート
- **vite.config.ts**: Vite の設定
- **tsconfig.json**: TypeScript の設定

## APIの使用例

### 認証

```bash
# ユーザー登録
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "email": "user@example.com",
    "password": "password123"
  }'

# ログイン
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "password": "password123"
  }'
```

### 動画管理

```bash
# 動画一覧を取得
curl http://localhost:5000/api/videos?page=1&per_page=20

# 特定の動画を取得
curl http://localhost:5000/api/videos/1
```

### カテゴリ管理（管理者のみ）

```bash
# カテゴリ一覧
curl http://localhost:5000/api/categories

# カテゴリ作成（要認証・管理者権限）
curl -X POST http://localhost:5000/api/categories \
  -H "Content-Type: application/json" \
  -d '{
    "name": "新しいカテゴリ",
    "description": "説明"
  }'
```

## トラブルシューティング

### エラー: `ModuleNotFoundError: No module named 'flask'`

**原因**: Python の仮想環境が有効になっていない、または依存パッケージがインストールされていない

**解決方法**:
```bash
cd backend
source venv/bin/activate  # or: venv\Scripts\activate
pip install -r requirements.txt
```

### エラー: `Address already in use`

**原因**: ポート 5000 または 3000 が既に使用中

**解決方法**:
- 既に実行されているプロセスを終了するか、別のターミナルで実行
- ポート番号を変更（`app.py` の `app.run(port=5001)` など）

### エラー: `CORS policy: No 'Access-Control-Allow-Origin' header`

**原因**: CORS 設定が正しくない

**解決方法**:
```python
# backend/config.py で確認
CORS_ORIGINS = 'http://localhost:3000'
```

### データベースファイルが見つからない

**原因**: `instance/` ディレクトリが存在しない

**解決方法**:
```bash
cd backend
mkdir -p instance
python app.py  # 自動的にDBが作成されます
```

## よくある質問

**Q: バックエンド・フロントエンド両方を同時に実行するには？**

A: 2つのターミナルを開いて、各々でサーバーを起動してください。

**Q: 本番環境でのデプロイ方法は？**

A: このドキュメントの「今後の拡張予定」で実装予定です。

**Q: データベースをリセットするには？**

A: `backend/instance/app.db` ファイルを削除してから、`python app.py` を実行してください。

## その他のリソース

- `.github/copilot-instructions.md`: AI コーディングエージェント向けのガイド
- `README.md`: プロジェクト全体のドキュメント
