// DOM要素の取得
const form = document.getElementById('shortenForm');
const originalUrlInput = document.getElementById('originalUrl');
const customCodeInput = document.getElementById('customCode');
const submitBtn = document.getElementById('submitBtn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoader = submitBtn.querySelector('.btn-loader');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');
const resultContainer = document.getElementById('resultContainer');
const shortUrlLink = document.getElementById('shortUrl');
const originalUrlDisplay = document.getElementById('originalUrlDisplay');
const shortCodeDisplay = document.getElementById('shortCodeDisplay');
const copyBtn = document.getElementById('copyBtn');
const createAnotherBtn = document.getElementById('createAnotherBtn');

// エラーメッセージを表示
function showError(message) {
    errorText.textContent = message;
    errorMessage.style.display = 'flex';
    resultContainer.style.display = 'none';
    
    // 3秒後に自動で消す
    setTimeout(() => {
        hideError();
    }, 5000);
}

// エラーメッセージを非表示
function hideError() {
    errorMessage.style.display = 'none';
}

// 結果を表示
function showResult(data) {
    shortUrlLink.href = data.shortUrl;
    shortUrlLink.textContent = data.shortUrl;
    originalUrlDisplay.textContent = data.originalUrl;
    shortCodeDisplay.textContent = data.shortCode;
    
    resultContainer.style.display = 'block';
    errorMessage.style.display = 'none';
    
    // フォームを非表示
    form.style.display = 'none';
}

// フォームをリセット
function resetForm() {
    form.reset();
    form.style.display = 'block';
    resultContainer.style.display = 'none';
    hideError();
}

// ローディング状態を設定
function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    if (isLoading) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline-block';
    } else {
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
    }
}

// URLのバリデーション
function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

// カスタムコードのバリデーション
function validateCustomCode(code) {
    if (!code) return true; // 空の場合はOK
    
    if (code.length < 3 || code.length > 20) {
        return '3-20文字で入力してください';
    }
    
    if (!/^[a-zA-Z0-9_-]+$/.test(code)) {
        return '英数字、ハイフン、アンダースコアのみ使用可能です';
    }
    
    return true;
}

// フォーム送信処理
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const url = originalUrlInput.value.trim();
    const customCode = customCodeInput.value.trim();
    
    // バリデーション
    if (!url) {
        showError('URLを入力してください');
        return;
    }
    
    if (!isValidUrl(url)) {
        showError('有効なURL（http://またはhttps://で始まる）を入力してください');
        return;
    }
    
    const codeValidation = validateCustomCode(customCode);
    if (codeValidation !== true) {
        showError(codeValidation);
        return;
    }
    
    hideError();
    setLoading(true);
    
    try {
        const requestBody = {
            url: url
        };
        
        if (customCode) {
            requestBody.customCode = customCode;
        }
        
        const response = await fetch('/api/shorten', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            // エラーレスポンス
            if (data.error) {
                showError(data.error);
            } else {
                showError('エラーが発生しました。もう一度お試しください。');
            }
            return;
        }
        
        // 成功
        showResult(data);
        
    } catch (error) {
        console.error('Error:', error);
        showError('ネットワークエラーが発生しました。接続を確認してください。');
    } finally {
        setLoading(false);
    }
});

// コピーボタンの処理
copyBtn.addEventListener('click', async () => {
    const url = shortUrlLink.textContent;
    
    try {
        await navigator.clipboard.writeText(url);
        
        // コピー成功のフィードバック
        const originalHTML = copyBtn.innerHTML;
        copyBtn.classList.add('copied');
        copyBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
            </svg>
        `;
        
        setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.innerHTML = originalHTML;
        }, 2000);
        
    } catch (error) {
        console.error('Copy failed:', error);
        showError('コピーに失敗しました');
    }
});

// 別のURLを短縮するボタン
createAnotherBtn.addEventListener('click', () => {
    resetForm();
    originalUrlInput.focus();
});

// カスタムコード入力のリアルタイムバリデーション
customCodeInput.addEventListener('input', (e) => {
    const value = e.target.value;
    if (value && !/^[a-zA-Z0-9_-]*$/.test(value)) {
        e.target.value = value.replace(/[^a-zA-Z0-9_-]/g, '');
    }
});

// Enterキーでの送信を防ぐ（カスタムコード入力中）
customCodeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        submitBtn.click();
    }
});

// ページロード時にURLにフォーカス
window.addEventListener('load', () => {
    originalUrlInput.focus();
});

// URLが貼り付けられた時の自動トリミング
originalUrlInput.addEventListener('paste', (e) => {
    setTimeout(() => {
        originalUrlInput.value = originalUrlInput.value.trim();
    }, 0);
});

