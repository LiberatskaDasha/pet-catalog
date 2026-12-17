// Практикум №10: обрано Vue 3 через просте підключення через CDN та реактивне відображення компонентів.

console.log('script.js підключено');

const animals = [
    { 
        id: 1,
        name: 'Золотистий ретривер',
        species: 'dog',
        ageYears: 2,
        speciesLabel: 'Собака',
        image: 'assets/img/dog.jpg',
        alt: 'Золотистий ретривер на прогулянці',
        description: 'Дружелюбна та активна собака для всієї родини.',
        size: 'large',
        sizeLabel: 'Великий'
    },
    {
        id: 2,
        name: 'Шотландська висловуха',
        species: 'cat',
        ageYears: 4,
        speciesLabel: 'Кішка',
        image: 'assets/img/cat.jpg',
        alt: 'Сіра шотландська висловуха кішка',
        description: 'Спокійна, лагідна та дуже затишна кішка.',
        size: 'medium',
        sizeLabel: 'Середній'
    },
    {
        id: 3,
        name: 'Хвилястий папуга',
        species: 'parrot',
        ageYears: 1,
        speciesLabel: 'Папуга',
        image: 'assets/img/parrot.jpg',
        alt: 'Яскравий зелений хвилястий папуга',
        description: "Товариський та грайливий птах із яскравим пір'ям.",
        size: 'small',
        sizeLabel: 'Малий' 
    }
];

const RANDOM_PET_API_URL = 'http://localhost:3000/api/pets/random';

const STORAGE_KEY = 'petCatalogPets';
const MIGRATION_FLAG = 'petCatalogMigrated';
const DB_NAME = 'PetCatalogDB';
const DB_VERSION = 1;
const STORE_NAME = 'pets';

let useIndexedDB = false;

function saveToLocalStorage(items)
{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function loadFromLocalStorage()
{
    try
    {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    }
    catch (error)
    {
        console.error('Пошкоджені дані в localStorage:', error);
        return [];
    }
}

// Відкриває базу IndexedDB; під час першого запуску створює object store «pets» з ключем id.
function openDB()
{
    return new Promise((resolve, reject) =>
    {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) =>
        {
            const db = event.target.result;

            if (!db.objectStoreNames.contains(STORE_NAME))
            {
                db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Додає нову тварину або оновлює наявну з тим самим id (операція put).
async function addItem(item)
{
    const db = await openDB();

    return new Promise((resolve, reject) =>
    {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

// Оновлення запису виконується тією самою операцією put.
async function updateItem(item)
{
    return addItem(item);
}

// Читає всі записи зі сховища «pets» (транзакція лише для читання).
async function getAllItems()
{
    const db = await openDB();

    return new Promise((resolve, reject) =>
    {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const request = tx.objectStore(STORE_NAME).getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Видаляє тварину зі сховища за ключем id.
async function deleteItem(id)
{
    const db = await openDB();

    return new Promise((resolve, reject) =>
    {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
    });
}

// Одноразова міграція: переносить дані з localStorage в порожню IndexedDB (або записує стартових тварин) і ставить прапорець.
async function migrateFromLocalStorage()
{
    if (localStorage.getItem(MIGRATION_FLAG) === 'true')
    {
        return;
    }

    const stored = await getAllItems();

    if (stored.length === 0)
    {
        const legacy = loadFromLocalStorage();
        const source = legacy.length > 0 ? legacy : animals;

        for (const pet of source)
        {
            await addItem(pet);
        }

        console.log(`Міграція виконана: перенесено записів — ${source.length}`);
    }

    localStorage.setItem(MIGRATION_FLAG, 'true');
}

function loadFallbackPets()
{
    const saved = loadFromLocalStorage();

    if (saved.length > 0 || localStorage.getItem(STORAGE_KEY) !== null)
    {
        return saved;
    }

    return animals.slice();
}

// Перевіряє, що посилання на фото - це http(s)-адреса або відносний шлях, а не javascript:, data: чи інша схема.
function isSafeImageUrl(value)
{
    if (!value)
    {
        return true;
    }

    try
    {
        const url = new URL(value, window.location.href);

        return url.protocol === 'http:' || url.protocol === 'https:' || url.protocol === 'file:';
    }
    catch (error)
    {
        return false;
    }
}

// Компонент PetCard замінює ручне створення карток через renderAnimals() із практикуму №7.
const PetCard = 
{
    props:
    [
        'id', 'name', 'species', 'ageYears',
        'speciesLabel', 'image', 'alt',
        'description', 'size', 'sizeLabel', 'detail'
    ],

    emits: ['delete'],

    data()
    {
        return {
            isFavorite: false
        };
    },

    computed:
    {
        safeImage()
        {
            return isSafeImageUrl(this.image) ? this.image : '';
        }
    },

    methods: 
    {
        toggleFavorite() 
        {
            this.isFavorite = !this.isFavorite;
        },

        onCardClick(event)
        {
            if (event.target.closest('a[data-link]'))
            {
                return;
            }

            this.toggleFavorite();
        }
    },

    template: `
        <article class="card"
                :class="[ageYears < 3 ? 'young' : 'adult',
                    { 'card--favorite': isFavorite }]"
                :data-species="species"
                role="button"
                tabindex="0"
                :aria-pressed="isFavorite"
                :aria-label="name + (isFavorite ? ': прибрати з обраного' : ': додати до обраного')"
                @click="onCardClick"
                @keydown.enter.prevent="toggleFavorite"
                @keydown.space.prevent="toggleFavorite">

            <h3>{{ name }}</h3>

            <span v-if="isFavorite" class="favorite-badge">
                ♥ Обране
            </span>

            <span v-if="size && sizeLabel"
                class="size-badge"
                :class="'size-badge--' + size">
                {{ sizeLabel }}
            </span>

            <img v-if="safeImage" :src="safeImage" :alt="alt || name">

            <p>Вид: {{ speciesLabel }}</p>

            <p v-if="description">{{ description }}</p>

            <a v-if="!detail"
                class="details-link"
                :href="'#/pets/' + id"
                data-link
                @keydown.stop>
                Детальніше
            </a>

            <button type="button"
                class="delete-btn"
                :aria-label="'Видалити: ' + name"
                @click.stop="$emit('delete', id)"
                @keydown.stop>
                Видалити
            </button>
        </article>
    `
};

const petsVue = Vue.createApp(
{
    components: 
    {
        PetCard
    },

    data() 
    {
        return {
            pets: [],
            selectedSpecies: 'all'
        };
    },

    methods:
    {
        async removePet(id)
        {
            try
            {
                if (useIndexedDB)
                {
                    await deleteItem(id);
                    this.pets = await getAllItems();
                }
                else
                {
                    this.pets = this.pets.filter(pet => pet.id !== id);
                    saveToLocalStorage(this.pets);
                }

                updatePetsCount();
            }
            catch (error)
            {
                console.error('Не вдалося видалити запис:', error);
                showStorageMessage('Не вдалося видалити тварину зі сховища.');
            }
        }
    },

    computed:
    {
        filteredPets()
        {
            if (this.selectedSpecies === 'all') 
            {
                return this.pets;
            }

            return this.pets.filter(
                pet => pet.species === this.selectedSpecies
            );
        }
    }
}).mount('#pets-list');

const petsCount = document.querySelector('#pets-count');

function updatePetsCount()
{
    petsCount.textContent = `Кількість тварин у каталозі: ${petsVue.pets.length}`;
    syncFish();
}

const storageStatus = document.querySelector('#storage-status');

function showStorageMessage(message)
{
    storageStatus.textContent = message;
    storageStatus.hidden = false;
}

const petForm = document.querySelector('#pet-form');
const petNameInput = document.querySelector('#pet-name');
const petSpeciesSelect = document.querySelector('#pet-species');
const petAgeInput = document.querySelector('#pet-age');
const petAgeError = document.querySelector('#pet-age-error');
const petPhotoInput = document.querySelector('#pet-photo');
const petNotesInput = document.querySelector('#pet-notes');
const petPhotoError = document.querySelector('#pet-photo-error');

// Перевіряє посилання на фото під час введення та відображає повідомлення про помилку.
petPhotoInput.addEventListener('input', () =>
{
    const message = isSafeImageUrl(petPhotoInput.value.trim()) ? '' : 'Дозволені лише посилання http:// або https://.';

    petPhotoInput.setCustomValidity(message);
    petPhotoError.textContent = message;
});

// Перевіряє вік тварини під час введення та відображає повідомлення про помилку.
petAgeInput.addEventListener('input', () => 
{
    const age = Number(petAgeInput.value);

    if (petAgeInput.value !== '' && (age < 0 || age > 50)) 
    {
        const message = 'Вік тварини має бути від 0 до 50 років.';

        petAgeInput.setCustomValidity(message);
        petAgeError.textContent = message;
    } 
    else 
    {
        petAgeInput.setCustomValidity('');
        petAgeError.textContent = '';
    }
});

const speciesLabels = 
{
    dog: 'Собака',
    cat: 'Кішка',
    parrot: 'Папуга'
};

function getNextId()
{
    return petsVue.pets.reduce((max, pet) => Math.max(max, pet.id), 0) + 1;
}

const speciesFilter = document.querySelector('#species-select');

function renderFilteredAnimals() 
{
    petsVue.selectedSpecies = speciesFilter.value;
}

// Оновлює картки каталогу після зміни вибраного виду тварини.
speciesFilter.addEventListener('change', renderFilteredAnimals);

// Обробляє надсилання форми та додає нову тварину до каталогу без перезавантаження сторінки.
petForm.addEventListener('submit', async event =>
{
    event.preventDefault();

    const name = petNameInput.value.trim();
    const species = petSpeciesSelect.value;
    const ageYears = Number(petAgeInput.value);
    const photoUrl = petPhotoInput.value.trim();
    const notes = petNotesInput.value.trim();

    if (!name || !isSafeImageUrl(photoUrl))
    {
        petPhotoError.textContent = isSafeImageUrl(photoUrl) ? '' : 'Дозволені лише посилання http:// або https://.';
        return;
    }

    const newAnimal =
    {
        id: getNextId(),
        name: name,
        species: species,
        ageYears: ageYears,
        speciesLabel: speciesLabels[species],
        image: photoUrl,
        alt: name,
        description: notes || 'Додано через форму.'
    };

    try
    {
        if (useIndexedDB)
        {
            await addItem(newAnimal);
            petsVue.pets = await getAllItems();
        }
        else
        {
            petsVue.pets.push(newAnimal);
            saveToLocalStorage(petsVue.pets);
        }
    }
    catch (error)
    {
        console.error('Не вдалося зберегти тварину:', error);
        showStorageMessage('Не вдалося зберегти тварину у сховищі.');
        return;
    }

    speciesFilter.value = 'all';
    renderFilteredAnimals();

    updatePetsCount();

    petForm.reset();
});

// Завантажує каталог: виконує міграцію, читає дані з IndexedDB і передає їх у реактивний стан Vue.
async function initCatalog()
{
    try
    {
        await migrateFromLocalStorage();
        petsVue.pets = await getAllItems();
        useIndexedDB = true;
    }
    catch (error)
    {
        console.error('IndexedDB недоступна:', error);
        showStorageMessage('IndexedDB недоступна (можливо, увімкнено приватний режим). Дані зберігаються в localStorage.');
        petsVue.pets = loadFallbackPets();
    }

    updatePetsCount();
    catalogReady = true;
    renderRoute();
}

initCatalog();

// Пошук і підрахунок тварин заданого виду.
function showAnimalsBySpecies(selectedSpecies) 
{
    let count = 0;

    console.log(`Тварини виду "${selectedSpecies}":`);

    for (const animal of animals) 
    {
        if (animal.species === selectedSpecies) 
        {
            console.log(animal.name);
            count++;
        }
    }

    console.log(`Кількість знайдених тварин: ${count}`);
}

showAnimalsBySpecies('cat');

// Класифікація тварин за умовною віковою межею у 3 роки.
function classifyAnimalsByAge() 
{
    console.log('Класифікація тварин за віком:');

    for (const animal of animals) 
    {
        if (animal.ageYears < 3) 
        {
            console.log(`${animal.name} (${animal.ageYears} р.) — молода тварина`);
        } 
        else 
        {
            console.log(`${animal.name} (${animal.ageYears} р.) — доросла тварина`);
        }
    }
}

classifyAnimalsByAge();

// Перетворення віку тварин з років у місяці.
const ageInMonths = years => years * 12;

console.log('Вік тварин у місяцях:');

for (const animal of animals) 
{
    console.log(`${animal.name}: ${animal.ageYears} р. = ${ageInMonths(animal.ageYears)} міс.`);
}

const dogImageContainer = document.querySelector('#dog-image-container');
const dogLoading = document.querySelector('#dog-loading');
const dogError = document.querySelector('#dog-error');
const dogRefreshButton = document.querySelector('#dog-refresh');

// Створює картку випадкової тварини із фото та підписом і відображає її в контейнері.
function renderRandomPet(pet) 
{
    const figure = document.createElement('figure');

    const image = document.createElement('img');
    image.src = isSafeImageUrl(pet.image) ? pet.image : '';
    image.alt = pet.alt;

    const caption = document.createElement('figcaption');
    caption.textContent = `${pet.name} - ${pet.speciesLabel}, ${pet.ageYears} р.`;

    figure.append(image, caption);
    dogImageContainer.replaceChildren(figure);
}

// Завантажує випадкову тварину з локального сервера: GET /api/pets/random
async function loadRandomPet() 
{
    dogLoading.hidden = false;
    dogError.hidden = true;
    dogError.textContent = '';
    dogRefreshButton.disabled = true;

    try 
    {
        const response = await fetch(RANDOM_PET_API_URL);

        if (!response.ok) 
        {
            throw new Error(`Помилка HTTP: ${response.status}`);
        }

        const data = await response.json();

        console.log('Дані від локального сервера:', data);
        renderRandomPet(data);
    } 
    catch (error) 
    {
        dogError.textContent =
            'Не вдалося завантажити тварину із сервера. Спробуйте ще раз.';
        dogError.hidden = false;

        console.error('Не вдалося отримати дані з локального сервера:', error);
    } 
    finally 
    {
        dogLoading.hidden = true;
        dogRefreshButton.disabled = false;
    }
}

// Повторно завантажує випадкову тварину після натискання кнопки.
dogRefreshButton.addEventListener('click', loadRandomPet);

loadRandomPet();

// Практикум №12: Canvas-анімація «рибки, що плавають». Кількість рибок дорівнює кількості записів у каталозі.
const aquariumCanvas = document.querySelector('#aquarium');
const aquariumCtx = aquariumCanvas.getContext('2d');
const aquariumToggle = document.querySelector('#aquarium-toggle');
const aquariumInfo = document.querySelector('#aquarium-info');

const MAX_FISH = 30;

const fishColors =
{
    dog: '#e07b39',
    cat: '#8e6bbf',
    parrot: '#2f9e6d'
};

let fishes = [];
let aquariumFrameId = null;
let aquariumPausedByUser = false;

// Створює об'єкт рибки на основі запису каталогу: колір залежить від виду, розмір - від віку.
function createFish(pet, index)
{
    return {
        id: pet.id,
        name: pet.name,
        color: fishColors[pet.species] || '#3b82c4',
        size: 12 + Math.min(Number(pet.ageYears) || 0, 10) * 1.5,
        x: Math.random() * aquariumCanvas.width,
        baseY: 40 + ((index * 0.37) % 1) * (aquariumCanvas.height - 80),
        amplitude: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 0.9,
        direction: index % 2 === 0 ? 1 : -1
    };
}

// Синхронізує масив рибок із записами каталогу: нові записи додають рибок, видалені - прибирають.
function syncFish()
{
    const pets = petsVue.pets.slice(0, MAX_FISH);
    const existing = new Map(fishes.map(fish => [fish.id, fish]));

    fishes = pets.map((pet, index) => existing.get(pet.id) || createFish(pet, index));

    aquariumInfo.textContent = `Рибок в акваріумі: ${fishes.length} (за кількістю записів у каталозі: ${petsVue.pets.length})`;

    if (aquariumFrameId === null)
    {
        drawAquarium();
    }
}

// Оновлює положення кожної рибки; після виходу за межі полотна рибка з'являється з протилежного боку.
function updateFish()
{
    const margin = 60;

    for (const fish of fishes)
    {
        fish.x += fish.speed * fish.direction;

        if (fish.x > aquariumCanvas.width + margin)
        {
            fish.x = -margin;
        }
        else if (fish.x < -margin)
        {
            fish.x = aquariumCanvas.width + margin;
        }
    }
}

// Малює одну рибку: тіло, хвіст і око; вертикальне положення змінюється по синусоїді.
function drawFish(fish)
{
    const y = fish.baseY + fish.amplitude * Math.sin(fish.x * 0.02 + fish.phase);

    aquariumCtx.save();
    aquariumCtx.translate(fish.x, y);
    aquariumCtx.scale(fish.direction, 1);

    aquariumCtx.fillStyle = fish.color;

    aquariumCtx.beginPath();
    aquariumCtx.ellipse(0, 0, fish.size, fish.size * 0.6, 0, 0, Math.PI * 2);
    aquariumCtx.fill();

    aquariumCtx.beginPath();
    aquariumCtx.moveTo(-fish.size * 0.8, 0);
    aquariumCtx.lineTo(-fish.size * 1.6, -fish.size * 0.6);
    aquariumCtx.lineTo(-fish.size * 1.6, fish.size * 0.6);
    aquariumCtx.closePath();
    aquariumCtx.fill();

    aquariumCtx.fillStyle = '#fff';
    aquariumCtx.beginPath();
    aquariumCtx.arc(fish.size * 0.5, -fish.size * 0.15, fish.size * 0.14, 0, Math.PI * 2);
    aquariumCtx.fill();

    aquariumCtx.restore();

    aquariumCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    aquariumCtx.font = '12px Arial, sans-serif';
    aquariumCtx.textAlign = 'center';
    aquariumCtx.fillText(fish.name, fish.x, y - fish.size * 0.9);
}

// Перемальовує кадр: очищає полотно, малює воду та всіх рибок.
function drawAquarium()
{
    aquariumCtx.clearRect(0, 0, aquariumCanvas.width, aquariumCanvas.height);

    const water = aquariumCtx.createLinearGradient(0, 0, 0, aquariumCanvas.height);
    water.addColorStop(0, '#5fb4e8');
    water.addColorStop(1, '#14507a');
    aquariumCtx.fillStyle = water;
    aquariumCtx.fillRect(0, 0, aquariumCanvas.width, aquariumCanvas.height);

    if (fishes.length === 0)
    {
        aquariumCtx.fillStyle = '#fff';
        aquariumCtx.font = '16px Arial, sans-serif';
        aquariumCtx.textAlign = 'center';
        aquariumCtx.fillText('Каталог порожній - рибок немає', aquariumCanvas.width / 2, aquariumCanvas.height / 2);
        return;
    }

    fishes.forEach(drawFish);
}

// Цикл анімації: оновлення стану, перемальовування кадру та запит наступного кадру.
function animateAquarium()
{
    updateFish();
    drawAquarium();
    aquariumFrameId = requestAnimationFrame(animateAquarium);
}

function startAquarium()
{
    if (aquariumFrameId === null)
    {
        aquariumFrameId = requestAnimationFrame(animateAquarium);
    }
}

// Зупиняє цикл анімації через cancelAnimationFrame.
function stopAquarium()
{
    if (aquariumFrameId !== null)
    {
        cancelAnimationFrame(aquariumFrameId);
        aquariumFrameId = null;
    }
}

aquariumToggle.addEventListener('click', () =>
{
    aquariumPausedByUser = !aquariumPausedByUser;

    if (aquariumPausedByUser)
    {
        stopAquarium();
    }
    else
    {
        startAquarium();
    }

    aquariumToggle.textContent = aquariumPausedByUser ? 'Запустити анімацію' : 'Зупинити анімацію';
});

// Анімація зупиняється, коли акваріум поза екраном, і поновлюється після повернення (якщо користувач її не вимкнув).
new IntersectionObserver(entries =>
{
    if (entries[0].isIntersecting && !aquariumPausedByUser)
    {
        startAquarium();
    }
    else
    {
        stopAquarium();
    }
}).observe(aquariumCanvas);

// Клієнтська маршрутизація (hash-based) без фреймворку. Усі «сторінки» рендеряться в контейнер #app.
const appContainer = document.querySelector('#app');
const homeView = document.querySelector('#home-view');
const navLinks = document.querySelectorAll('header nav a');

const speciesTitles =
{
    dog: 'Собаки',
    cat: 'Коти',
    parrot: 'Папуги'
};

let currentViewApp = null;
let catalogReady = false;

// Таблиця маршрутів: шаблон шляху та view-функція, яка малює відповідну «сторінку».
const routes =
[
    { path: '/', view: renderHome },
    { path: '/pets/:id', view: renderPetDetail },
    { path: '/species/:species', view: renderSpecies }
];

// Зіставляє поточний шлях із шаблонами маршрутів і витягує параметри (:id, :species).
function matchRoute(path)
{
    const pathParts = path.split('/').filter(Boolean);

    for (const route of routes)
    {
        const routeParts = route.path.split('/').filter(Boolean);

        if (routeParts.length !== pathParts.length)
        {
            continue;
        }

        const params = {};

        const isMatch = routeParts.every((part, i) =>
        {
            if (part.startsWith(':'))
            {
                params[part.slice(1)] = decodeURIComponent(pathParts[i]);
                return true;
            }

            return part === pathParts[i];
        });

        if (isMatch)
        {
            return { view: route.view, params };
        }
    }

    return null;
}

function navigate(path)
{
    location.hash = path;
}

function getCurrentPath()
{
    return location.hash.slice(1) || '/';
}

// Знищує Vue-застосунок попередньої «сторінки» та підставляє новий вміст у контейнер.
function showView(node)
{
    if (currentViewApp)
    {
        currentViewApp.unmount();
        currentViewApp = null;
    }

    appContainer.replaceChildren(node);
}

// Створює «сторінку» зі списком карток; картки - той самий компонент PetCard, що й на головній.
function mountPetPage(title, pets, detail)
{
    const node = document.createElement('section');
    node.className = 'route-page';

    const page = Vue.createApp(
    {
        components: { PetCard },

        data()
        {
            return { title, pets, detail };
        },

        methods:
        {
            async removePet(id)
            {
                await petsVue.removePet(id);
                detail ? navigate('/') : renderRoute();
            }
        },

        template: `
            <h2>{{ title }}</h2>
            <a href="#/" data-link class="back-link">← До всіх тварин</a>
            <p v-if="!pets.length">Тварин цього виду в каталозі немає.</p>
            <div class="cards">
                <pet-card v-for="pet in pets" :key="pet.id" v-bind="pet" :detail="detail" @delete="removePet"></pet-card>
            </div>
            <ul v-if="detail && pets.length" class="pet-facts">
                <li>Номер у каталозі: {{ pets[0].id }}</li>
                <li>Вік: {{ pets[0].ageYears }} р.</li>
            </ul>
        `
    });

    page.mount(node);
    showView(node);
    currentViewApp = page;
}

function renderHome()
{
    showView(homeView);
}

function renderSpecies(params)
{
    if (!speciesTitles[params.species])
    {
        renderNotFound();
        return;
    }

    const pets = petsVue.pets.filter(pet => pet.species === params.species);

    mountPetPage(speciesTitles[params.species], pets, false);
}

function renderPetDetail(params)
{
    const pet = petsVue.pets.find(item => String(item.id) === params.id);

    if (!pet)
    {
        renderNotFound();
        return;
    }

    mountPetPage(pet.name, [pet], true);
}

function renderNotFound()
{
    const node = document.createElement('section');
    node.className = 'route-page';
    node.innerHTML = '<h2>Сторінку не знайдено</h2><p>Такого маршруту або запису не існує.</p><a href="#/" data-link>На головну</a>';

    showView(node);
}

function renderLoading()
{
    const node = document.createElement('section');
    node.className = 'route-page';
    const message = document.createElement('p');
    message.textContent = 'Завантаження каталогу...';
    node.append(message);

    showView(node);
}

// Визначає поточний шлях, знаходить маршрут і викликає його view-функцію.
function renderRoute()
{
    const path = getCurrentPath();
    const match = matchRoute(path);

    if (match && !catalogReady && path !== '/')
    {
        renderLoading();
    }
    else if (match)
    {
        match.view(match.params);
    }
    else
    {
        renderNotFound();
    }

    navLinks.forEach(link =>
    {
        link.toggleAttribute('aria-current', link.getAttribute('href') === '#' + path);
    });
}

// Перехоплює кліки по посиланнях з data-link і виконує клієнтську навігацію без перезавантаження.
document.addEventListener('click', event =>
{
    const link = event.target.closest('a[data-link]');

    if (!link)
    {
        return;
    }

    event.preventDefault();
    navigate(link.getAttribute('href').slice(1));
});

window.addEventListener('hashchange', renderRoute);

renderRoute();