// Найпростіший сервер на вбудованому модулі http: роздає файли застосунку та JSON-дані каталогу тварин.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, '..');

// Локальні дані каталогу: 7 записів у тій самій формі, що й у клієнтському масиві animals.
const pets = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'pets.json'), 'utf8'));

const mimeTypes =
{
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml'
};

// Надсилає відповідь у форматі JSON із потрібним статус-кодом, заголовком Content-Type та дозволом CORS.
function sendJson(res, status, body)
{
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify(body));
}

// Обробляє ендпоінти API: список тварин, випадкова тварина та тварина за id.
function handleApi(req, res, pathname)
{
    if (req.method !== 'GET')
    {
        sendJson(res, 405, { error: 'Метод не підтримується' });
        return;
    }

    if (pathname === '/api/pets')
    {
        sendJson(res, 200, pets);
        return;
    }

    if (pathname === '/api/pets/random')
    {
        const randomPet = pets[Math.floor(Math.random() * pets.length)];
        sendJson(res, 200, randomPet);
        return;
    }

    const match = pathname.match(/^\/api\/pets\/([^/]+)$/);

    if (match)
    {
        const pet = pets.find(item => String(item.id) === match[1]);

        if (!pet)
        {
            sendJson(res, 404, { error: 'Тварину не знайдено' });
            return;
        }

        sendJson(res, 200, pet);
        return;
    }

    sendJson(res, 404, { error: 'Ендпоінт не знайдено' });
}

// Роздає статичні файли застосунку (index.html, CSS, JS, зображення) з батьківської теки.
function serveStatic(res, pathname)
{
    const relativePath = pathname === '/' ? 'index.html' : decodeURIComponent(pathname.slice(1));
    const filePath = path.join(PUBLIC_DIR, relativePath);
    const isHidden = /^(server|node_modules|\.git)([\\/]|$)/.test(relativePath);

    if (!filePath.startsWith(PUBLIC_DIR) || isHidden)
    {
        sendJson(res, 404, { error: 'Файл не знайдено' });
        return;
    }

    fs.readFile(filePath, (error, data) =>
    {
        if (error)
        {
            sendJson(res, 404, { error: 'Файл не знайдено' });
            return;
        }

        const contentType = mimeTypes[path.extname(filePath)] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
}

const server = http.createServer((req, res) =>
{
    const { pathname } = new URL(req.url, `http://${req.headers.host}`);

    console.log(`${req.method} ${req.url}`);

    if (pathname.startsWith('/api/'))
    {
        handleApi(req, res, pathname);
    }
    else
    {
        serveStatic(res, pathname);
    }
});

server.listen(PORT, () => console.log(`Сервер запущено на http://localhost:${PORT}`));
