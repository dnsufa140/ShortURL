document.addEventListener('DOMContentLoaded', function () {
    const urlInput = document.getElementById('urlInput');
    const shortenButton = document.getElementById('shortenButton');
    const resultContainer = document.getElementById('resultContainer');
    const insertPageUrlButton = document.getElementById('insertPageUrlButton');

    const apiKey = 'CeJpiMADBnLfOWTp';

    insertPageUrlButton.addEventListener('click', () => {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs.length > 0) {
                urlInput.value = tabs[0].url;
            }
        });
    });

    shortenButton.textContent = 'Сократить';

    shortenButton.addEventListener('click', () => {
        const url = urlInput.value.trim();
        if (url) {
            shortenWithClkLi(url);
        } else {
            displayMessage('error', 'Введите URL');
        }
    });

    function shortenWithClkLi(url) {
        fetch('https://lnk.name/extention_handler_clck.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, apiKey })
        })
        .then(response => response.json())
        .then(data => {
            if (data.shorturl) {
                let clkLiShortUrl = data.shorturl.startsWith('http') ? data.shorturl : `https://${data.shorturl}`;
                shortenWithClckRu(clkLiShortUrl);
            } else {
                displayMessage('error', data.message || 'Ошибка: не удалось сократить ссылку');
            }
        })
        .catch(error => {
            displayMessage('error', 'Ошибка сети');
            console.error('Ошибка:', error);
        });
    }

    function shortenWithClckRu(url) {
        chrome.runtime.sendMessage({ action: 'shortenWithClckRu', url: url }, (response) => {
            if (response.success) {
                resultContainer.innerHTML = `<div class="result">
                    <div class="resultlink-container">
                        <a class="resultlink" href="${response.shortUrl}" target="_blank">
                            <svg width="24px" fill="currentColor" height="24px" viewBox="0 0 24 24">
                                <path color="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M10.94 8.81851C9.76843 9.99008 9.76843 11.8896 10.94 13.0612C11.3305 13.4517 11.3305 14.0848 10.94 14.4754C10.5495 14.8659 9.91631 14.8659 9.52579 14.4754C7.57317 12.5227 7.57317 9.35692 9.52579 7.4043L13.0613 3.86876C15.0139 1.91614 18.1798 1.91614 20.1324 3.86876C22.085 5.82138 22.085 8.98721 20.1324 10.9398L19.0398 12.0325C18.6492 12.423 18.0161 12.423 17.6255 12.0325C17.235 11.6419 17.235 11.0088 17.6255 10.6183L18.7182 9.52562C19.8898 8.35404 19.8898 6.45455 18.7182 5.28298C17.5466 4.1114 15.6471 4.1114 14.4755 5.28298L10.94 8.81851ZM13.061 15.1813C14.2325 14.0097 14.2325 12.1102 13.061 10.9387C12.6704 10.5481 12.6704 9.91497 13.061 9.52444C13.4515 9.13392 14.0846 9.13392 14.4752 9.52444C16.4278 11.4771 16.4278 14.6429 14.4752 16.5955L10.975 20.0957C9.02237 22.0483 5.85654 22.0483 3.90392 20.0957C1.9513 18.1431 1.9513 14.9772 3.90392 13.0246L4.92922 11.9993C5.31975 11.6088 5.95291 11.6088 6.34344 11.9993C6.73396 12.3898 6.73396 13.023 6.34344 13.4135L5.31813 14.4388C4.14656 15.6104 4.14656 17.5099 5.31813 18.6815C6.48971 19.853 8.3892 19.853 9.56077 18.6815L13.061 15.1813Z"></path>
                            </svg>
                            ${response.shortUrl}
                        </a>
                    </div>
                    <div>
                        <button id="copyShortLinkButton" class="copybutton">Копировать</button>
                        <div id="copyMessage" style="display:none; background-color: #2f3747; color: white; padding: 10px 20px; border-radius: 16px; margin-left: 16px;">
                            Скопирована!
                        </div>
                    </div>
                </div>`;

                document.getElementById('copyShortLinkButton').addEventListener('click', () => {
                    copyToClipboard(response.shortUrl);
                });
            } else {
                displayMessage('error', 'Ошибка сокращения через clck.ru: ' + response.error);
            }
        });
    }

    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            const copyMessage = document.getElementById('copyMessage');
            copyMessage.style.display = 'inline-block';

            setTimeout(() => {
                copyMessage.style.display = 'none';
            }, 3000);
        }).catch(err => {
            console.error('Ошибка копирования:', err);
        });
    }

    function displayMessage(type, text) {
        const color = type === 'error' ? 'red' : 'green';
        resultContainer.innerHTML = `<div class="mt-16" style="color:${color}">${text}</div>`;
    }
});
