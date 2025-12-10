# 動画配信アプリ

社内教養動画配信プラットフォーム。動画の閲覧・アップロード管理、管理者認証、カテゴリ分類、分析機能を提供する。

## 技術スタック

- **バックエンド**: Python + Flask
- **データベース**: SQLite
- **フロントエンド**: TypeScript, HTML, CSS
- **ビルドツール**: Vite
- **パッケージマネージャー**: pip (Python), npm (Node.js)

## プロジェクト構造

```
linux-test/
├── backend/                  # Flask REST API
│   ├── app.py               # Flask アプリケーション
│   ├── config.py            # Flask 設定
│   ├── db.py                # SQLite接続・初期化
│   ├── requirements.txt      # Python依存パッケージ
│   ├── routes/              # APIエンドポイント (blueprint)
│   │   ├── auth.py          # 認証エンドポイント
│   │   ├── videos.py        # 動画管理エンドポイント
│   │   ├── categories.py    # カテゴリ管理エンドポイント
│   │   └── analytics.py     # 分析エンドポイント
│   ├── models/              # SQLAlchemy ORM モデル
│   │   ├── user.py
│   │   ├── video.py
│   │   ├── category.py
│   │   ├── video_category.py
│   │   └── video_view.py
│   └── instance/            # SQLiteデータベースファイル
├── frontend/                # TypeScript + HTML/CSS
│   ├── src/
│   │   ├── api/             # API 呼び出しモジュール
│   │   ├── main.ts          # アプリケーションエントリーポイント
│   │   └── style.css        # グローバルスタイル
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── .github/
│   └── copilot-instructions.md
├── .gitignore
└── README.md
```

## セットアップ方法

### バックエンド (Flask)

```bash
cd backend

# 仮想環境を作成・有効化
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 依存パッケージをインストール
pip install -r requirements.txt

# データベースを初期化
python -c "from app import create_app; app = create_app(); app.app_context().push()"

# 開発サーバーを起動
python app.py
```

**バックエンドは** `http://localhost:5000` **で実行されます**

### フロントエンド (TypeScript + Vite)

```bash
cd frontend

# 依存パッケージをインストール
npm install

# 開発サーバーを起動
npm run dev
```

**フロントエンドは** `http://localhost:3000` **で実行されます**

## 主要機能

### 1. 動画管理
- 動画のアップロード（認証ユーザーのみ）
- 動画情報の表示・編集・削除
- メタデータ（タイトル、説明、カテゴリ）の管理
- エンドポイント: `GET/POST /api/videos`, `GET/PUT/DELETE /api/videos/{id}`

### 2. 認証・権限管理
- ユーザー登録・ログイン
- 通常ユーザー（閲覧権限）と管理者（管理権限）を区別
- セッション管理 (Flask-Login)
- エンドポイント: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`

### 3. カテゴリシステム
- カテゴリの作成・編集・削除（管理者のみ）
- 動画とカテゴリのN:M関連付け
- エンドポイント: `GET/POST /api/categories`, `GET/PUT/DELETE /api/categories/{id}`

### 4. 分析機能
- 動画ごとの視聴回数・視聴時間追跡
- ユーザーごとの視聴履歴
- プラットフォーム全体の統計情報
- エンドポイント: `/api/analytics/*`

## APIエンドポイント一覧

### 認証
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `POST /api/auth/logout` - ログアウト
- `GET /api/auth/me` - 現在のユーザー情報
- `GET /api/auth/users/{id}` - ユーザー情報取得

### 動画
- `GET /api/videos` - 動画一覧（ページネーション対応）
- `GET /api/videos/{id}` - 動画詳細
- `POST /api/videos` - 動画アップロード（要認証）
- `PUT /api/videos/{id}` - 動画情報編集
- `DELETE /api/videos/{id}` - 動画削除

### カテゴリ
- `GET /api/categories` - カテゴリ一覧
- `GET /api/categories/{id}` - カテゴリ詳細
- `POST /api/categories` - カテゴリ作成（管理者のみ）
- `PUT /api/categories/{id}` - カテゴリ編集（管理者のみ）
- `DELETE /api/categories/{id}` - カテゴリ削除（管理者のみ）

### 分析
- `GET /api/analytics/videos` - 全動画の分析情報
- `GET /api/analytics/videos/{id}` - 動画詳細の分析
- `GET /api/analytics/users/{id}` - ユーザー視聴履歴
- `GET /api/analytics/summary` - プラットフォーム全体統計

## テスト

### Pythonユニットテスト
```bash
cd backend
pip install pytest
pytest tests/
```

### TypeScriptリント
```bash
cd frontend
npm run lint
```

## コーディング規約

### Python
- PEP 8 準拠
- Black でフォーマット: `black backend/`
- Flask Blueprint で機能ごとにモジュール分離
- SQLAlchemy モデル定義は `models/` 配下に集約
- 環境変数は `config.py` 経由で読み込み

### TypeScript
- ESLint + Prettier でフォーマット: `npm run format`
- 型安全性重視（`any` は避ける）
- API 通信は `src/api/` 配下のモジュール化

## データベーススキーマ

### users テーブル
```
id (PK)
username (unique)
email (unique)
password_hash
is_admin
created_at
updated_at
```

### videos テーブル
```
id (PK)
title
description
file_path
file_size
duration
uploader_id (FK to users)
created_at
updated_at
```

### categories テーブル
```
id (PK)
name (unique)
description
```

### video_categories テーブル (N:M)
```
id (PK)
video_id (FK to videos)
category_id (FK to categories)
```

### video_views テーブル (視聴ログ)
```
id (PK)
video_id (FK to videos)
user_id (FK to users)
watched_at
watch_duration
```

## 環境変数

### バックエンド (.env ファイル)
```
FLASK_ENV=development
FLASK_APP=app.py
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///instance/app.db
CORS_ORIGINS=http://localhost:3000
MAX_CONTENT_LENGTH=524288000  # 500MB
```

## トラブルシューティング

### バックエンドの起動エラー
- `ModuleNotFoundError`: 仮想環境が有効か確認し、`pip install -r requirements.txt` を実行
- データベースエラー: `instance/` ディレクトリが存在するか確認

### フロントエンドの起動エラー
- `npm run dev` でポート3000が使用中の場合、別のターミナルで実行

### CORS エラー
- `config.py` の `CORS_ORIGINS` がフロントエンドのURLと一致するか確認

## 今後の拡張予定

- [ ] ffmpeg による動画変換・最適化
- [ ] 動画再生進捗の保存
- [ ] 推奨動画アルゴリズム
- [ ] ユーザーコメント機能
- [ ] 動画字幕対応
- [ ] プログレッシブダウンロード

## リソース

- [Flask 公式ドキュメント](https://flask.palletsprojects.com/)
- [SQLAlchemy ORM](https://docs.sqlalchemy.org/)
- [TypeScript 公式ガイド](https://www.typescriptlang.org/docs/)
- [Vite ドキュメント](https://vitejs.dev/)
