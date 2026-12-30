chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'shortenWithClckRu') {
        const url = request.url;
        fetch(`https://lnk.name/clck.php?url=${encodeURIComponent(url)}`)
            .then(response => response.json())
            .then(data => {
                if (data.shortUrl) {
                    sendResponse({ success: true, shortUrl: data.shortUrl });
                } else {
                    sendResponse({ success: false, error: 'Не удалось сократить ссылку' });
                }
            })
            .catch(error => sendResponse({ success: false, error: error.message }));
        return true;
    }
});

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({ id: "shortenPageUrl", title: "Я.Кликер: Сократить ссылку на текущую страницу", contexts: ["page"] });
    chrome.contextMenus.create({ id: "shortenLink", title: "Я.Кликер: Сократить ссылку", contexts: ["link"] });
    chrome.contextMenus.create({ id: "shortenImageUrl", title: "Я.Кликер: Сократить ссылку на изображение", contexts: ["image"] });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    let urlToShorten = "";
    if (info.menuItemId === "shortenPageUrl") urlToShorten = tab.url;
    else if (info.menuItemId === "shortenLink") urlToShorten = info.linkUrl;
    else if (info.menuItemId === "shortenImageUrl") urlToShorten = info.srcUrl;

    if (urlToShorten) {
        const apiKey = 'CeJpiMADBnLfOWTp'; // Жёстко заданный API-ключ

        fetch('https://lnk.name/extention_handler_clck.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: urlToShorten, apiKey })
        })
        .then(response => {
            if (!response.ok) throw new Error('Ошибка сети');
            return response.json();
        })
        .then(data => {
            if (!data.shorturl) throw new Error('Ошибка: не удалось сократить ссылку');
            let clkLiUrl = data.shorturl.startsWith('http') ? data.shorturl : `https://${data.shorturl}`;
            return fetch(`https://lnk.name/clck.php?url=${encodeURIComponent(clkLiUrl)}`);
        })
        .then(response => {
            if (!response.ok) throw new Error('Ошибка: не удалось сократить ссылку');
            return response.json();
        })
        .then(data => {
            if (data.shortUrl) {
                chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: (text) => {
                        const textarea = document.createElement("textarea");
                        textarea.value = text;
                        document.body.appendChild(textarea);
                        textarea.select();
                        document.execCommand("copy");
                        document.body.removeChild(textarea);
                    },
                    args: [data.shortUrl]
                });
                chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    func: showNotification,
                    args: [data.shortUrl]
                });
            }
        })
        .catch(() => {
            chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: showNotification,
                args: ["Ошибка: не удалось сократить ссылку"]
            });
        });
    }
});

function showNotification(shortUrl) {
    const notificationContainer = document.createElement('div');
    notificationContainer.style.position = 'fixed';
    notificationContainer.style.top = '20px';
    notificationContainer.style.right = '20px';
    notificationContainer.style.backgroundColor = '#2f3747';
    notificationContainer.style.color = 'white';
    notificationContainer.style.padding = '10px 20px';
    notificationContainer.style.borderRadius = '16px';
    notificationContainer.style.zIndex = '9999';
    notificationContainer.style.fontFamily = '"Open Sans", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "Noto Sans", "Liberation Sans", Arial, sans-serif';
    notificationContainer.style.fontSize = '16px';
    notificationContainer.style.boxShadow = '0 .5rem 1rem rgba(0,0,0,.15)';
    notificationContainer.style.transition = 'opacity 0.3s ease-in-out';
    notificationContainer.style.opacity = '1';

    const message = document.createElement('div');
    message.textContent = "Ссылка успешно сокращена и скопирована!";
    notificationContainer.appendChild(message);

    document.body.appendChild(notificationContainer);

    setTimeout(() => {
        notificationContainer.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notificationContainer);
        }, 300);
    }, 5000);
}
