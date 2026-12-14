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

const DOG_API_URL = 'https://dog.ceo/api/breeds/image/random';

// Компонент PetCard замінює ручне створення карток через renderAnimals() із практикуму №7.
const PetCard = 
{
    props: 
    [
        'name', 'species', 'ageYears',
        'speciesLabel', 'image', 'alt',
        'description', 'size', 'sizeLabel'
    ],

    data() 
    {
        return {
            isFavorite: false
        };
    },

    methods: 
    {
        toggleFavorite() 
        {
            this.isFavorite = !this.isFavorite;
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
                @click="toggleFavorite"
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

            <img v-if="image" :src="image" :alt="alt || name">

            <p>Вид: {{ speciesLabel }}</p>

            <p v-if="description">{{ description }}</p>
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
            pets: animals,
            selectedSpecies: 'all'
        };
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
petsCount.textContent = `Кількість тварин у каталозі: ${animals.length}`;

const petForm = document.querySelector('#pet-form');
const petNameInput = document.querySelector('#pet-name');
const petSpeciesSelect = document.querySelector('#pet-species');
const petAgeInput = document.querySelector('#pet-age');
const petAgeError = document.querySelector('#pet-age-error');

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

const speciesFilter = document.querySelector('#species-select');

function renderFilteredAnimals() 
{
    petsVue.selectedSpecies = speciesFilter.value;
}

// Оновлює картки каталогу після зміни вибраного виду тварини.
speciesFilter.addEventListener('change', renderFilteredAnimals);

// Обробляє надсилання форми та додає нову тварину до каталогу без перезавантаження сторінки.
petForm.addEventListener('submit', event => 
{
    event.preventDefault();

    const name = petNameInput.value.trim();
    const species = petSpeciesSelect.value;
    const ageYears = Number(petAgeInput.value);

    if (!name) 
    {
        return;
    }

    const newAnimal = 
    {
        id: petsVue.pets.length + 1,
        name: name,
        species: species,
        ageYears: ageYears,
        speciesLabel: speciesLabels[species],
        description: 'Додано через форму.'
    };

    petsVue.pets.push(newAnimal);
    
    speciesFilter.value = 'all';
    renderFilteredAnimals();

    petsCount.textContent = `Кількість тварин у каталозі: ${petsVue.pets.length}`;

    petForm.reset();
});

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

// Створює HTML-зображення собаки та відображає його в контейнері.
function renderDogImage(imageUrl) 
{
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = 'Випадкова фотографія собаки';

    dogImageContainer.replaceChildren(image);
}

// Завантажує випадкове фото через Dog CEO API: https://dog.ceo/api/breeds/image/random
async function loadDogImage() 
{
    dogLoading.hidden = false;
    dogError.hidden = true;
    dogError.textContent = '';
    dogRefreshButton.disabled = true;

    try 
    {
        const response = await fetch(DOG_API_URL);

        if (!response.ok) 
        {
            throw new Error(`Помилка HTTP: ${response.status}`);
        }

        const data = await response.json();

        if (data.status !== 'success') 
        {
            throw new Error(`Помилка Dog CEO API: ${data.status}`);
        }

        console.log('Дані від Dog CEO API:', data);
        renderDogImage(data.message);
    } 
    catch (error) 
    {
        dogError.textContent =
            'Не вдалося завантажити фотографію собаки. Спробуйте ще раз.';
        dogError.hidden = false;

        console.error('Не вдалося отримати дані Dog CEO API:', error);
    } 
    finally 
    {
        dogLoading.hidden = true;
        dogRefreshButton.disabled = false;
    }
}

// Повторно завантажує фотографію після натискання кнопки.
dogRefreshButton.addEventListener('click', loadDogImage);

loadDogImage();
