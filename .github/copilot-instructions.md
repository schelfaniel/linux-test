# Copilot Instructions for linux-test (動画配信アプリ)

## プロジェクト概要
社内教養動画配信プラットフォーム。動画の閲覧・アップロード管理、管理者認証、カテゴリ分類、分析機能を提供する。

## 技術スタック
- **バックエンド**: Python + Flask
- **データベース**: SQLite
- **フロントエンド**: TypeScript, HTML, CSS
- **動画処理**: ffmpeg
- **アーキテクチャ**: Flask (REST API) + TypeScript (フロント)

## プロジェクト構造（予定）
```
linux-test/
├── backend/          # Flask REST API
│   ├── app.py        # Flask アプリケーション
│   ├── config.py     # Flask 設定
│   ├── db.py         # SQLite接続・初期化
│   ├── requirements.txt
│   ├── routes/       # APIエンドポイント (blueprint)
│   ├── models/       # SQLAlchemy ORM モデル
│   ├── utils/        # ffmpeg統合、ユーティリティ
│   └── instance/      # SQLiteデータベースファイル
├── frontend/         # TypeScript + HTML/CSS
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
├── README.md
└── .github/
    └── copilot-instructions.md
```

## 主要機能の実装ガイド

### 1. 動画管理機能
- アップロード時にffmpegで動画を検証・変換（subprocess 使用）
- メタデータ（タイトル、説明、カテゴリ）を SQLite に保存（SQLAlchemy ORM）
- 視聴回数追跡用に動画IDごとの再生ログを `video_views` テーブルに記録
- `app/routes/videos.py` で GET/POST/DELETE エンドポイント実装

### 2. 認証・権限管理
- 管理者ログイン機能（Flask-Login または JWT推奨）
- ユーザー認証情報を `users` テーブルに保存（password はhash化）
- 通常ユーザー（閲覧権限）と管理者（管理権限）を `is_admin` フラグで区別
- Flask-CORS で CORS 設定、`app/routes/auth.py` に認証エンドポイント実装
### 3. 分析機能
- 視聴回数、視聴時間、ユーザー統計を SQLite で集計（SQLAlchemy クエリ）
- `/api/analytics` エンドポイントで JSON 形式で統計情報を返す
- フロントでChart.jsで可視化

### 4. カテゴリシステム
- カテゴリは `categories` テーブルで管理
- 動画とカテゴリの N:M 関連付けは `video_categories` 中間テーブル
- 管理者のみがカテゴリを作成・編集・削除（`app/routes/categories.py`）理者のみ）
## 開発ワークフロー

### セットアップ
```bash
# バックエンド
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
flask db upgrade  # マイグレーション実行（Flask-Migrate 使用時）
flask run

# フロントエンド
cd frontend
npm install
npm run dev
```

### テスト
```bash
# Python ユニットテスト
cd backend
pytest tests/

# TypeScript ユニットテスト
cd frontend
## コーディング規約

### Python
- PEP 8 準拠、Black でフォーマット
- Flask Blueprintで機能ごとにモジュール分離
- SQLAlchemy モデル定義は `models/` 配下に集約
- 環境変数は `config.py` 経由で読み込み（`os.getenv()`）

### TypeScript
- ESLint + Prettier 設定
- 型安全性重視（`any`は避ける）
- API 通信は `src/api/` 配下のモジュール化

## Flask プロジェクト固有パターン

### app.py の構造例
```python
from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
CORS(app)
db = SQLAlchemy(app)

# Blueprint登録
from routes import auth, videos, categories, analytics
app.register_blueprint(auth.bp)
app.register_blueprint(videos.bp)
```

### SQLite パス
- DB ファイル: `backend/instance/app.db`
- Flask 設定: `SQLALCHEMY_DATABASE_URI = 'sqlite:///instance/app.db'`

## リソース
- [Flask 公式ドキュメント](https://flask.palletsprojects.com/)
- [SQLAlchemy ORM](https://docs.sqlalchemy.org/)
- [ffmpeg 公式ドキュメント](https://ffmpeg.org/documentation.html)
- [TypeScript 公式ガイド](https://www.typescriptlang.org/docs/)
- PEP 8 準拠
- Black でフォーマット推奨

### TypeScript
- ESLint + Prettier 設定
- 型安全性重視（`any`は避ける）

## リソース
- ffmpeg 公式ドキュメント
- Flask/FastAPI の選択によりドキュメント参照
- TypeScript 公式ガイド

---
*このドキュメントは初期段階の指針です。プロジェクト進行に伴い更新してください。*
