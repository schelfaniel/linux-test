import './style.css';

// State management
interface AppState {
  currentPage: string;
  user: any;
  isLoggedIn: boolean;
}

const state: AppState = {
  currentPage: 'home',
  user: null,
  isLoggedIn: false,
};

const app = document.querySelector<HTMLDivElement>('#app')!;

// Render functions
function renderApp() {
  switch (state.currentPage) {
    case 'home':
      renderHome();
      break;
    case 'login':
      renderLogin();
      break;
    case 'register':
      renderRegister();
      break;
    case 'videos':
      renderVideos();
      break;
    case 'upload':
      renderUpload();
      break;
    case 'video':
      renderVideoDetail();
      break;
    default:
      renderHome();
  }
}

function renderLayout(content: string) {
  const navHTML = state.isLoggedIn
    ? `<li><a href="#" onclick="navigate('upload')">動画アップロード</a></li>
       <li><a href="#" onclick="navigate('profile')">${state.user?.username || 'プロフィール'}</a></li>
       <li><a href="#" onclick="logout()">ログアウト</a></li>`
    : `<li><a href="#" onclick="navigate('login')">ログイン</a></li>
       <li><a href="#" onclick="navigate('register')">登録</a></li>`;

  return `
    <div class="container">
      <header class="header">
        <h1>動画配信アプリ</h1>
        <nav>
          <ul>
            <li><a href="#" onclick="navigate('home')">ホーム</a></li>
            <li><a href="#" onclick="navigate('videos')">動画一覧</a></li>
            ${navHTML}
          </ul>
        </nav>
      </header>
      <main class="main">
        ${content}
      </main>
      <footer class="footer">
        <p>&copy; 2025 動画配信アプリ. All rights reserved.</p>
      </footer>
    </div>
  `;
}

function renderHome() {
  const content = `
    <section class="hero">
      <h2>社内教養動画配信プラットフォーム</h2>
      <p>質の高い教養動画を随時配信しています</p>
    </section>
    <section class="videos-section">
      <h3>最新動画</h3>
      <div class="videos-grid" id="videosGrid">
        <p>動画を読み込み中...</p>
      </div>
    </section>
  `;
  app.innerHTML = renderLayout(content);
  loadVideos();
}

function renderLogin() {
  const content = `
    <div class="auth-form">
      <h2>ログイン</h2>
      <form id="loginForm">
        <div class="form-group">
          <label for="username">ユーザー名</label>
          <input type="text" id="username" name="username" required>
        </div>
        <div class="form-group">
          <label for="password">パスワード</label>
          <input type="password" id="password" name="password" required>
        </div>
        <button type="submit" class="btn-submit">ログイン</button>
      </form>
      <p>アカウントがありませんか？ <a href="#" onclick="navigate('register')">登録</a></p>
    </div>
  `;
  app.innerHTML = renderLayout(content);
  
  const form = document.getElementById('loginForm') as HTMLFormElement;
  form?.addEventListener('submit', handleLogin);
}

function renderRegister() {
  const content = `
    <div class="auth-form">
      <h2>登録</h2>
      <form id="registerForm">
        <div class="form-group">
          <label for="reg-username">ユーザー名</label>
          <input type="text" id="reg-username" name="username" required>
        </div>
        <div class="form-group">
          <label for="reg-email">メールアドレス</label>
          <input type="email" id="reg-email" name="email" required>
        </div>
        <div class="form-group">
          <label for="reg-password">パスワード</label>
          <input type="password" id="reg-password" name="password" required>
        </div>
        <button type="submit" class="btn-submit">登録</button>
      </form>
      <p>既にアカウントをお持ちですか？ <a href="#" onclick="navigate('login')">ログイン</a></p>
    </div>
  `;
  app.innerHTML = renderLayout(content);
  
  const form = document.getElementById('registerForm') as HTMLFormElement;
  form?.addEventListener('submit', handleRegister);
}

function renderVideos() {
  const content = `
    <section class="videos-section">
      <h2>動画一覧</h2>
      <div class="videos-grid" id="videosGrid">
        <p>動画を読み込み中...</p>
      </div>
    </section>
  `;
  app.innerHTML = renderLayout(content);
  loadVideos();
}

function renderVideoDetail() {
  const videoId = (state as any).currentVideoId;
  if (!videoId) {
    navigate('videos');
    return;
  }

  const content = `
    <div class="video-detail">
      <button class="btn-back" onclick="navigate('videos')">← 戻る</button>
      <div id="videoPlayer">
        <p>読み込み中...</p>
      </div>
      <div id="videoInfo">
        <h2 id="videoTitle">読み込み中...</h2>
        <p id="videoDescription"></p>
        <p id="videoStats"></p>
      </div>
    </div>
  `;
  app.innerHTML = renderLayout(content);
  loadVideoDetail(videoId);
}

function renderUpload() {
  if (!state.isLoggedIn) {
    alert('ログインしてください');
    navigate('login');
    return;
  }

  const content = `
    <div class="upload-form">
      <h2>動画をアップロード</h2>
      <form id="uploadForm">
        <div class="form-group">
          <label for="title">タイトル <span class="required">*</span></label>
          <input type="text" id="title" name="title" required>
        </div>
        <div class="form-group">
          <label for="description">説明</label>
          <textarea id="description" name="description" rows="4"></textarea>
        </div>
        <div class="form-group">
          <label for="file">動画ファイル <span class="required">*</span></label>
          <input type="file" id="file" name="file" accept="video/*" required>
          <small>対応形式: MP4, AVI, MOV, MKV, WebM（最大500MB）</small>
        </div>
        <div class="form-group">
          <label for="categories">カテゴリ</label>
          <div id="categoriesContainer">
            <p>カテゴリを読み込み中...</p>
          </div>
        </div>
        <button type="submit" class="btn-submit">アップロード</button>
      </form>
    </div>
  `;
  app.innerHTML = renderLayout(content);
  loadCategories();
  
  const form = document.getElementById('uploadForm') as HTMLFormElement;
  form?.addEventListener('submit', handleUpload);
}

// Navigation
function navigate(page: string) {
  state.currentPage = page;
  renderApp();
}

// API calls
async function handleLogin(e: Event) {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  const username = (form.querySelector('#username') as HTMLInputElement).value;
  const password = (form.querySelector('#password') as HTMLInputElement).value;

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      alert(`ログイン失敗: ${error.error || '不明なエラー'}`);
      return;
    }

    const data = await response.json();
    state.user = data.user;
    state.isLoggedIn = true;
    alert('ログイン成功！');
    navigate('home');
  } catch (error) {
    console.error('ログインエラー:', error);
    alert('ログイン処理中にエラーが発生しました');
  }
}

async function handleRegister(e: Event) {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  const username = (form.querySelector('#reg-username') as HTMLInputElement).value;
  const email = (form.querySelector('#reg-email') as HTMLInputElement).value;
  const password = (form.querySelector('#reg-password') as HTMLInputElement).value;

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      alert(`登録失敗: ${error.error || '不明なエラー'}`);
      return;
    }

    const data = await response.json();
    alert('登録成功！ログインしてください。');
    navigate('login');
  } catch (error) {
    console.error('登録エラー:', error);
    alert('登録処理中にエラーが発生しました');
  }
}

async function logout() {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    state.user = null;
    state.isLoggedIn = false;
    navigate('home');
  } catch (error) {
    console.error('ログアウトエラー:', error);
  }
}

// Load and display videos
async function loadVideos() {
  try {
    const response = await fetch('/api/videos?page=1&per_page=6');
    const data = await response.json();
    
    const videosGrid = document.querySelector('#videosGrid')!;
    
    if (data.videos && data.videos.length > 0) {
      videosGrid.innerHTML = data.videos
        .map(
          (video: any) => `
            <div class="video-card" onclick="viewVideo(${video.id})">
              <div class="video-thumbnail">
                <p>🎥</p>
              </div>
              <h4>${video.title}</h4>
              <p>${video.description || '説明なし'}</p>
              <p class="meta">再生数: ${video.view_count}</p>
            </div>
          `
        )
        .join('');
    } else {
      videosGrid.innerHTML = '<p>動画がまだ登録されていません</p>';
    }
  } catch (error) {
    console.error('動画読み込みエラー:', error);
    const videosGrid = document.querySelector('#videosGrid')!;
    if (videosGrid) {
      videosGrid.innerHTML = '<p>動画の読み込みに失敗しました</p>';
    }
  }
}

async function loadCategories() {
  try {
    const response = await fetch('/api/categories');
    const categories = await response.json();
    
    const container = document.querySelector('#categoriesContainer')!;
    if (Array.isArray(categories) && categories.length > 0) {
      container.innerHTML = categories
        .map(
          (cat: any) => `
            <label class="category-checkbox">
              <input type="checkbox" name="category_ids" value="${cat.id}">
              ${cat.name}
            </label>
          `
        )
        .join('');
    } else {
      container.innerHTML = '<p>カテゴリがありません</p>';
    }
  } catch (error) {
    console.error('カテゴリ読み込みエラー:', error);
    const container = document.querySelector('#categoriesContainer')!;
    if (container) {
      container.innerHTML = '<p>カテゴリの読み込みに失敗しました</p>';
    }
  }
}

async function handleUpload(e: Event) {
  e.preventDefault();
  const form = e.target as HTMLFormElement;
  const fileInput = form.querySelector('#file') as HTMLInputElement;
  const file = fileInput.files?.[0];
  const title = (form.querySelector('#title') as HTMLInputElement).value;
  const description = (form.querySelector('#description') as HTMLTextAreaElement).value;
  const categoryCheckboxes = form.querySelectorAll('input[name="category_ids"]:checked') as NodeListOf<HTMLInputElement>;
  
  if (!file) {
    alert('ファイルを選択してください');
    return;
  }

  if (file.size > 500 * 1024 * 1024) {
    alert('ファイルサイズが大きすぎます（最大500MB）');
    return;
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', title);
  formData.append('description', description);
  
  categoryCheckboxes.forEach((checkbox) => {
    formData.append('category_ids', checkbox.value);
  });

  try {
    const response = await fetch('/api/videos', {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      alert(`アップロード失敗: ${error.error || '不明なエラー'}`);
      return;
    }

    const data = await response.json();
    alert('動画がアップロードされました！');
    navigate('videos');
  } catch (error) {
    console.error('アップロードエラー:', error);
    alert('アップロード処理中にエラーが発生しました');
  }
}

// Global functions for onclick handlers
(window as any).navigate = navigate;
(window as any).logout = logout;
(window as any).viewVideo = viewVideo;

// Video detail loading
async function loadVideoDetail(videoId: number) {
  try {
    const response = await fetch(`/api/videos/${videoId}`);
    if (!response.ok) {
      alert('動画が見つかりません');
      navigate('videos');
      return;
    }

    const video = await response.json();
    
    const playerDiv = document.querySelector('#videoPlayer')!;
    playerDiv.innerHTML = `
      <video width="100%" height="600" controls>
        <source src="/api/videos/${videoId}/stream" type="video/mp4">
        ブラウザが動画再生に対応していません
      </video>
    `;
    
    document.querySelector('#videoTitle')!.textContent = video.title;
    document.querySelector('#videoDescription')!.textContent = video.description || '説明なし';
    document.querySelector('#videoStats')!.innerHTML = `
      <p>再生数: ${video.view_count} | アップロード: ${new Date(video.created_at).toLocaleDateString('ja-JP')}</p>
    `;
  } catch (error) {
    console.error('動画読み込みエラー:', error);
    alert('動画の読み込みに失敗しました');
    navigate('videos');
  }
}

function viewVideo(videoId: number) {
  (state as any).currentVideoId = videoId;
  navigate('video');
}

// Initial render
renderHome();

